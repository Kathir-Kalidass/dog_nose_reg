import csv
import random
from pathlib import Path

from PIL import Image
from torch.utils.data import Dataset
from torchvision import transforms


class IdentityDataset(Dataset):
    def __init__(self, samples: list[tuple[Path, int]], image_size: int = 224, augment: bool = False):
        self.samples = samples
        if augment:
            self.transform = transforms.Compose([
                transforms.RandomResizedCrop(image_size, scale=(0.85, 1.0)),
                transforms.RandomHorizontalFlip(p=0.5),
                transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.10),
                transforms.ToTensor(),
                transforms.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
            ])
        else:
            self.transform = transforms.Compose([
                transforms.Resize((image_size, image_size)),
                transforms.ToTensor(),
                transforms.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
            ])

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, index: int):
        path, label = self.samples[index]
        with Image.open(path) as image:
            image = image.convert("RGB")
            tensor = self.transform(image)
        return tensor, label


def build_identity_splits(
    train_root: Path,
    val_fraction: float = 0.10,
    seed: int = 42,
) -> tuple[list[tuple[Path, int]], list[tuple[Path, int]], list[str]]:
    if not 0.0 < val_fraction < 1.0:
        raise ValueError("val_fraction must be between zero and one")
    identities = sorted(
        (path for path in train_root.iterdir() if path.is_dir()),
        key=lambda path: path.name,
    )
    if len(identities) < 2:
        raise ValueError(f"At least two identity folders are required under {train_root}")
    rng = random.Random(seed)
    rng.shuffle(identities)
    val_count = min(max(1, round(len(identities) * val_fraction)), len(identities) - 1)
    val_ids = identities[:val_count]
    train_ids = identities[val_count:]

    train_samples: list[tuple[Path, int]] = []
    val_samples: list[tuple[Path, int]] = []
    class_names = [path.name for path in train_ids]
    class_to_label = {name: index for index, name in enumerate(class_names)}

    for identity_dir in train_ids:
        for path in identity_dir.glob("*"):
            if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png"}:
                train_samples.append((path, class_to_label[identity_dir.name]))

    for identity_dir in val_ids:
        for path in identity_dir.glob("*"):
            if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png"}:
                val_samples.append((path, -1))

    if not train_samples:
        raise ValueError(f"No training images found under {train_root}")
    return train_samples, val_samples, class_names


def write_manifest(
    output: Path,
    train_root: Path,
    val_fraction: float = 0.10,
    seed: int = 42,
) -> dict:
    train_samples, val_samples, class_names = build_identity_splits(
        train_root,
        val_fraction=val_fraction,
        seed=seed,
    )
    train_identities = set(class_names)
    validation_identities = {path.parent.name for path, _ in val_samples}
    rows = []
    identities = sorted(path for path in train_root.iterdir() if path.is_dir())
    for identity_dir in identities:
        for path in identity_dir.iterdir():
            if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png"}:
                rows.append(
                    {
                        "identity": identity_dir.name,
                        "split": (
                            "train" if identity_dir.name in train_identities else "validation"
                        ),
                        "path": str(path),
                    }
                )
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["identity", "split", "path"])
        writer.writeheader()
        writer.writerows(rows)
    return {
        "identities": len(identities),
        "training_identities": len(train_identities),
        "validation_identities": len(validation_identities),
        "images": len(rows),
        "training_images": len(train_samples),
        "validation_images": len(val_samples),
        "validation_fraction": val_fraction,
        "seed": seed,
    }
