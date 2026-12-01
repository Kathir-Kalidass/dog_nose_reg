from collections import defaultdict

import numpy as np


def _normalize_embeddings(embeddings: np.ndarray) -> np.ndarray:
    vectors = np.asarray(embeddings, dtype=np.float32)
    if vectors.ndim != 2 or vectors.shape[0] == 0:
        raise ValueError("embeddings must be a non-empty 2D array")
    norms = np.linalg.norm(vectors, axis=1, keepdims=True)
    if np.any(norms <= 1e-12):
        raise ValueError("embeddings must not contain zero vectors")
    return vectors / norms


def _group_indices(labels: np.ndarray) -> dict[str, list[int]]:
    groups: dict[str, list[int]] = defaultdict(list)
    for index, identity in enumerate(labels):
        groups[str(identity)].append(index)
    return groups


def pair_verification_metrics(
    embeddings: np.ndarray,
    identities: list[str],
    *,
    max_negative_pairs: int = 100_000,
    target_far: float = 0.01,
    seed: int = 42,
) -> dict[str, float | int]:
    vectors = _normalize_embeddings(embeddings)
    labels = np.asarray(identities, dtype=str)
    if len(labels) != len(vectors):
        raise ValueError("identities and embeddings must have the same length")
    if not 0.0 < target_far < 1.0:
        raise ValueError("target_far must be between zero and one")

    groups = _group_indices(labels)
    positive_scores = []
    for indices in groups.values():
        if len(indices) < 2:
            continue
        left, right = np.triu_indices(len(indices), k=1)
        index_array = np.asarray(indices)
        positive_scores.extend(
            np.einsum(
                "ij,ij->i",
                vectors[index_array[left]],
                vectors[index_array[right]],
            )
        )
    if not positive_scores or len(groups) < 2:
        raise ValueError("verification metrics require at least two images per identity and two identities")

    rng = np.random.default_rng(seed)
    negative_left: list[np.ndarray] = []
    negative_right: list[np.ndarray] = []
    collected = 0
    while collected < max_negative_pairs:
        candidate_count = max(1024, (max_negative_pairs - collected) * 2)
        left = rng.integers(0, len(labels), size=candidate_count)
        right = rng.integers(0, len(labels), size=candidate_count)
        valid = labels[left] != labels[right]
        left, right = left[valid], right[valid]
        take = min(len(left), max_negative_pairs - collected)
        if take:
            negative_left.append(left[:take])
            negative_right.append(right[:take])
            collected += take
    negative_scores = np.concatenate(
        [
            np.einsum("ij,ij->i", vectors[left], vectors[right])
            for left, right in zip(negative_left, negative_right, strict=True)
        ]
    )

    positives = np.asarray(positive_scores, dtype=np.float64)
    negatives = np.asarray(negative_scores, dtype=np.float64)
    sorted_negatives = np.sort(negatives)
    lower = np.searchsorted(sorted_negatives, positives, side="left")
    upper = np.searchsorted(sorted_negatives, positives, side="right")
    auc = np.mean((lower + 0.5 * (upper - lower)) / len(negatives))

    threshold = np.quantile(negatives, 1.0 - target_far, method="higher")
    threshold = np.nextafter(threshold, np.inf)
    true_accept = float(np.mean(positives >= threshold))
    false_accept = float(np.mean(negatives >= threshold))
    precision = true_accept * len(positives) / (
        true_accept * len(positives) + false_accept * len(negatives)
    )
    specificity = 1.0 - false_accept
    balanced_accuracy = 0.5 * (true_accept + specificity)

    return {
        "positive_pairs": len(positives),
        "negative_pairs": len(negatives),
        "auc": float(auc),
        "target_far": float(target_far),
        "threshold": float(threshold),
        "measured_far": false_accept,
        "recall_at_target_far": true_accept,
        "precision_at_target_far": float(precision),
        "balanced_accuracy_at_target_far": float(balanced_accuracy),
    }


def open_set_search_metrics(
    embeddings: np.ndarray,
    identities: list[str],
    *,
    target_unknown_far: float = 0.01,
    seed: int = 42,
) -> dict[str, float | int]:
    vectors = _normalize_embeddings(embeddings)
    labels = np.asarray(identities, dtype=str)
    if len(labels) != len(vectors):
        raise ValueError("identities and embeddings must have the same length")
    if not 0.0 < target_unknown_far < 1.0:
        raise ValueError("target_unknown_far must be between zero and one")

    groups = _group_indices(labels)
    identity_names = sorted(groups)
    if len(identity_names) < 2:
        raise ValueError("open-set metrics require at least two identities")

    rng = np.random.default_rng(seed)
    rng.shuffle(identity_names)
    known_identities = set(identity_names[: max(1, len(identity_names) // 2)])
    unknown_identities = set(identity_names) - known_identities

    gallery_vectors = []
    gallery_identities = []
    probe_indices = []
    probe_identities = []
    for identity, indices in groups.items():
        shuffled = rng.permutation(indices)
        if identity in known_identities:
            gallery_count = max(1, len(shuffled) // 2)
            gallery_vectors.append(vectors[shuffled[:gallery_count]].mean(axis=0))
            gallery_identities.append(identity)
            selected_probes = shuffled[gallery_count:]
        else:
            selected_probes = shuffled
        probe_indices.extend(selected_probes.tolist())
        probe_identities.extend([identity] * len(selected_probes))

    gallery = _normalize_embeddings(np.asarray(gallery_vectors))
    probes = vectors[np.asarray(probe_indices)]
    probe_labels = np.asarray(probe_identities, dtype=str)
    similarities = probes @ gallery.T
    best_indices = similarities.argmax(axis=1)
    best_scores = similarities[np.arange(len(probes)), best_indices]
    predicted_identities = np.asarray(gallery_identities, dtype=str)[best_indices]

    unknown_mask = np.isin(probe_labels, list(unknown_identities))
    known_mask = ~unknown_mask
    unknown_scores = best_scores[unknown_mask]
    if len(unknown_scores) == 0 or not np.any(known_mask):
        raise ValueError("open-set split must contain known and unknown probes")

    threshold = np.quantile(
        unknown_scores,
        1.0 - target_unknown_far,
        method="higher",
    )
    threshold = np.nextafter(threshold, np.inf)
    accepted = best_scores >= threshold
    known_correct = (predicted_identities == probe_labels) & accepted & known_mask
    known_top1 = predicted_identities[known_mask] == probe_labels[known_mask]
    unknown_rejection = ~accepted[unknown_mask]
    false_accepts = accepted[unknown_mask]
    total_accepts = int(np.sum(accepted))
    precision = float(np.sum(known_correct) / total_accepts) if total_accepts else 0.0
    known_recall = float(np.mean(known_correct[known_mask]))
    unknown_recall = float(np.mean(unknown_rejection))

    return {
        "gallery_identities": len(gallery_identities),
        "known_probe_count": int(np.sum(known_mask)),
        "unknown_probe_count": int(np.sum(unknown_mask)),
        "target_unknown_far": float(target_unknown_far),
        "threshold": float(threshold),
        "measured_unknown_far": float(np.mean(false_accepts)),
        "known_top1_accuracy": float(np.mean(known_top1)),
        "known_identification_recall": known_recall,
        "unknown_rejection_recall": unknown_recall,
        "precision": precision,
        "balanced_accuracy": 0.5 * (known_recall + unknown_recall),
    }
