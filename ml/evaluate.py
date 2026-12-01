import argparse
import csv
import json
from pathlib import Path

import torch
from dogprint.data import IdentityDataset, build_identity_splits
from dogprint.metrics import open_set_search_metrics, pair_verification_metrics
from dogprint.model import NoseEmbeddingModel
from PIL import Image
from torch.utils.data import DataLoader, Dataset
from torchvision import transforms


class PairDataset(Dataset):
    def __init__(self, csv_path: Path, test_root: Path, image_size: int = 224):
        self.test_root = test_root
        with csv_path.open(newline="", encoding="utf-8") as handle:
            self.rows = list(csv.DictReader(handle))
        if not self.rows:
            raise ValueError(f"No test pairs found in {csv_path}")
        self.transform = transforms.Compose([
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
        ])

    def __len__(self) -> int:
        return len(self.rows)

    def __getitem__(self, index: int):
        row = self.rows[index]
        left = self.test_root / row["imageA"]
        right = self.test_root / row["imageB"]
        if not left.is_file() or not right.is_file():
            raise FileNotFoundError(
                f"Test image missing. Pair images must be placed in {self.test_root}."
            )
        with Image.open(left) as image:
            left_tensor = self.transform(image.convert("RGB"))
        with Image.open(right) as image:
            right_tensor = self.transform(image.convert("RGB"))
        return left_tensor, right_tensor


def collect_embeddings(
    model: NoseEmbeddingModel,
    loader: DataLoader,
    device: torch.device,
) -> list[torch.Tensor]:
    embeddings = []
    model.eval()
    with torch.inference_mode():
        for images, _ in loader:
            embeddings.append(model(images.to(device)).float().cpu())
    return embeddings


def parse_args():
    parser = argparse.ArgumentParser(
        description="Evaluate unseen-identity validation and unlabeled test-pair similarities"
    )
    parser.add_argument("--checkpoint", type=Path, required=True)
    parser.add_argument("--train-root", type=Path, default=Path("dataset/dir_train"))
    parser.add_argument("--pairs", type=Path, default=Path("dataset/test/test_data.csv"))
    parser.add_argument("--test-root", type=Path, default=Path("dataset/test/test"))
    parser.add_argument("--batch-size", type=int, default=64)
    parser.add_argument("--max-negative-pairs", type=int, default=100_000)
    parser.add_argument("--target-far", type=float, default=0.01)
    parser.add_argument("--skip-unlabeled-test-pairs", action="store_true")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    checkpoint = torch.load(args.checkpoint, map_location=device, weights_only=False)
    model = NoseEmbeddingModel(model_name=checkpoint["model_name"], pretrained=False)
    model.load_state_dict(checkpoint["model"])
    model.to(device).eval()

    train_samples, val_samples, _ = build_identity_splits(
        args.train_root,
        val_fraction=checkpoint.get("val_fraction", 0.10),
        seed=checkpoint.get("seed", 42),
    )
    validation_loader = DataLoader(
        IdentityDataset(val_samples),
        batch_size=args.batch_size,
        shuffle=False,
    )
    validation_embeddings = torch.cat(
        collect_embeddings(model, validation_loader, device),
        dim=0,
    ).numpy()
    validation_identities = [path.parent.name for path, _ in val_samples]
    output = {
        "checkpoint": str(args.checkpoint),
        "model_name": checkpoint["model_name"],
        "best_epoch": checkpoint.get("epoch"),
        "validation_seed": checkpoint.get("seed", 42),
        "validation_fraction": checkpoint.get("val_fraction", 0.10),
        "validation": {
            "protocol": "identity-disjoint holdout; unseen dogs were not classifier training classes",
            "training_images": len(train_samples),
            "validation_images": len(val_samples),
            "training_identities": len(checkpoint["class_names"]),
            "validation_identities": len(set(validation_identities)),
            "pair_verification": pair_verification_metrics(
                validation_embeddings,
                validation_identities,
                max_negative_pairs=args.max_negative_pairs,
                target_far=args.target_far,
                seed=checkpoint.get("seed", 42),
            ),
            "open_set_search": open_set_search_metrics(
                validation_embeddings,
                validation_identities,
                target_unknown_far=args.target_far,
                seed=checkpoint.get("seed", 42),
            ),
        }
    }

    if not args.skip_unlabeled_test_pairs:
        pair_loader = DataLoader(
            PairDataset(args.pairs, args.test_root),
            batch_size=args.batch_size,
        )
        similarities = []
        with torch.inference_mode():
            for left, right in pair_loader:
                left_embedding = model(left.to(device))
                right_embedding = model(right.to(device))
                similarities.extend(
                    torch.sum(left_embedding * right_embedding, dim=1).cpu().tolist()
                )
        output["unlabeled_test_pairs"] = {
            "pair_count": len(similarities),
            "cosine_similarity": {
                "min": round(min(similarities), 6),
                "max": round(max(similarities), 6),
                "mean": round(sum(similarities) / len(similarities), 6),
            },
            "labels_available": False,
            "accuracy": None,
            "warning": "Similarity statistics only; do not report match accuracy without pair labels.",
        }

    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
