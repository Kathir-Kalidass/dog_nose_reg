import sys
from pathlib import Path

import numpy as np
import pytest
import torch

sys.path.insert(0, str(Path(__file__).parents[1]))

from dogprint.data import build_identity_splits
from dogprint.metrics import open_set_search_metrics, pair_verification_metrics
from dogprint.model import ArcFaceHead


def test_identity_split_is_nonempty_and_disjoint(tmp_path: Path):
    train_root = tmp_path / "dir_train"
    for identity in ("10", "20", "30"):
        identity_dir = train_root / identity
        identity_dir.mkdir(parents=True)
        (identity_dir / "one.jpg").touch()
        (identity_dir / "two.jpg").touch()

    train_samples, val_samples, class_names = build_identity_splits(train_root, val_fraction=0.34)

    assert train_samples
    assert val_samples
    train_paths = {path for path, _ in train_samples}
    val_paths = {path for path, _ in val_samples}
    assert train_paths.isdisjoint(val_paths)
    train_identities = {path.parent.name for path, _ in train_samples}
    val_identities = {path.parent.name for path, _ in val_samples}
    assert train_identities.isdisjoint(val_identities)
    assert len(class_names) == len({name for name in class_names})


def test_arcface_margin_is_applied_in_radians():
    head = ArcFaceHead(embedding_dim=2, num_classes=2, scale=1.0, margin=0.5)
    with torch.no_grad():
        head.weight.copy_(torch.tensor([[1.0, 0.0], [0.0, 1.0]]))

    logits = head(torch.tensor([[1.0, 0.0]]), torch.tensor([0]))

    assert logits[0, 0].item() == pytest.approx(np.cos(0.5), abs=3e-4)


def test_pair_metrics_report_unseen_identity_verification():
    embeddings = np.array(
        [
            [1.0, 0.0],
            [1.0, 0.0],
            [0.0, 1.0],
            [0.0, 1.0],
        ],
        dtype=np.float32,
    )

    result = pair_verification_metrics(
        embeddings,
        ["dog-a", "dog-a", "dog-b", "dog-b"],
        max_negative_pairs=1000,
        target_far=0.05,
        seed=7,
    )

    assert result["auc"] == pytest.approx(1.0)
    assert result["recall_at_target_far"] == pytest.approx(1.0)


def test_open_set_search_rejects_unseen_identities():
    identity_vectors = np.eye(4, dtype=np.float32)
    embeddings = np.repeat(identity_vectors, repeats=4, axis=0)
    identities = [f"dog-{index}" for index in range(4) for _ in range(4)]

    result = open_set_search_metrics(embeddings, identities, seed=7)

    assert result["known_top1_accuracy"] == pytest.approx(1.0)
    assert result["known_identification_recall"] == pytest.approx(1.0)
    assert result["unknown_rejection_recall"] == pytest.approx(1.0)
