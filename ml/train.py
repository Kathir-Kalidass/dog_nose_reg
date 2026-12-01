import argparse
import json
import random
import time
from pathlib import Path

import numpy as np
import torch
from dogprint.data import IdentityDataset, build_identity_splits
from dogprint.metrics import open_set_search_metrics, pair_verification_metrics
from dogprint.model import ArcFaceHead, NoseEmbeddingModel
from torch.utils.data import DataLoader, WeightedRandomSampler


def seed_everything(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def seed_worker(worker_id: int) -> None:
    worker_seed = torch.initial_seed() % (2**32)
    np.random.seed(worker_seed)
    random.seed(worker_seed)


def parse_args():
    parser = argparse.ArgumentParser(description="Train a 512-D dog nose-print embedding model")
    parser.add_argument("--train-root", type=Path, default=Path("dataset/dir_train"))
    parser.add_argument("--output", type=Path, default=Path("ml/checkpoints"))
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--batch-size", type=int, default=4)
    parser.add_argument("--accumulation-steps", type=int, default=8)
    parser.add_argument("--learning-rate", type=float, default=1e-4)
    parser.add_argument("--head-learning-rate", type=float, default=1e-3)
    parser.add_argument("--val-fraction", type=float, default=0.10)
    parser.add_argument("--max-negative-pairs", type=int, default=100_000)
    parser.add_argument("--target-far", type=float, default=0.01)
    parser.add_argument("--patience", type=int, default=6)
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--pretrained", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    seed_everything(args.seed)
    train_samples, val_samples, class_names = build_identity_splits(
        args.train_root,
        val_fraction=args.val_fraction,
        seed=args.seed,
    )
    train_dataset = IdentityDataset(train_samples, augment=True)
    val_dataset = IdentityDataset(val_samples, augment=False)
    class_counts = np.bincount(
        [label for _, label in train_samples],
        minlength=len(class_names),
    )
    sample_weights = torch.as_tensor(
        1.0 / class_counts[np.asarray([label for _, label in train_samples])],
        dtype=torch.double,
    )
    generator = torch.Generator().manual_seed(args.seed)
    sampler = WeightedRandomSampler(
        sample_weights,
        num_samples=len(train_dataset),
        replacement=True,
        generator=generator,
    )

    loader_options = {
        "num_workers": args.workers,
        "pin_memory": torch.cuda.is_available(),
        "persistent_workers": args.workers > 0,
        "worker_init_fn": seed_worker,
    }
    if args.workers > 0:
        loader_options["prefetch_factor"] = 2
    train_loader = DataLoader(
        train_dataset,
        batch_size=args.batch_size,
        sampler=sampler,
        generator=generator,
        **loader_options,
    )
    val_loader = DataLoader(
        val_dataset,
        batch_size=max(args.batch_size, 16),
        shuffle=False,
        **loader_options,
    )
    val_identities = [path.parent.name for path, _ in val_samples]

    print(
        json.dumps(
            {
                "train_images": len(train_samples),
                "validation_images": len(val_samples),
                "training_identities": len(class_names),
                "held_out_identity_count": len({Path(p).parent.name for p, _ in val_samples}),
                "device": "cuda" if torch.cuda.is_available() else "cpu",
                "batch_size": args.batch_size,
                "effective_batch_size": args.batch_size * args.accumulation_steps,
                "seed": args.seed,
                "validation_protocol": "identity-disjoint open-set verification and search",
            },
            indent=2,
        ),
        flush=True,
    )

    if args.dry_run:
        return

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    if device.type == "cuda":
        torch.set_float32_matmul_precision("high")
    model = NoseEmbeddingModel(pretrained=args.pretrained).to(device)
    head = ArcFaceHead(512, len(class_names)).to(device)
    optimizer = torch.optim.AdamW(
        [
            {"params": model.parameters(), "lr": args.learning_rate},
            {"params": head.parameters(), "lr": args.head_learning_rate},
        ],
        weight_decay=1e-4,
    )
    criterion = torch.nn.CrossEntropyLoss()
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
        optimizer,
        T_max=args.epochs,
    )
    scaler = torch.amp.GradScaler("cuda", enabled=device.type == "cuda")

    args.output.mkdir(parents=True, exist_ok=True)
    best_recall = float("-inf")
    epochs_without_improvement = 0
    amp_dtype = torch.float16 if device.type == "cuda" else torch.bfloat16
    for epoch in range(args.epochs):
        started = time.monotonic()
        model.train()
        head.train()
        optimizer.zero_grad(set_to_none=True)
        total_loss = 0.0
        total_samples = 0
        for step, (images, labels) in enumerate(train_loader):
            images = images.to(device, non_blocking=True)
            labels = labels.to(device, non_blocking=True)
            group_start = (step // args.accumulation_steps) * args.accumulation_steps
            group_size = min(
                args.accumulation_steps,
                len(train_loader) - group_start,
            )
            with torch.autocast(
                device_type=device.type,
                dtype=amp_dtype,
                enabled=device.type == "cuda",
            ):
                embeddings = model(images)
                logits = head(embeddings, labels)
                batch_loss = criterion(logits, labels)
            scaler.scale(batch_loss / group_size).backward()
            total_loss += batch_loss.item() * images.size(0)
            total_samples += images.size(0)

            end_of_group = (step + 1) % args.accumulation_steps == 0
            if end_of_group or step + 1 == len(train_loader):
                scaler.unscale_(optimizer)
                torch.nn.utils.clip_grad_norm_(
                    list(model.parameters()) + list(head.parameters()),
                    max_norm=5.0,
                )
                scaler.step(optimizer)
                scaler.update()
                optimizer.zero_grad(set_to_none=True)

        mean_loss = total_loss / total_samples
        model.eval()
        val_embeddings = []
        with torch.inference_mode():
            for images, _ in val_loader:
                images = images.to(device, non_blocking=True)
                with torch.autocast(
                    device_type=device.type,
                    dtype=amp_dtype,
                    enabled=device.type == "cuda",
                ):
                    val_embeddings.append(model(images).float().cpu().numpy())
        val_embeddings_array = np.concatenate(val_embeddings)
        pair_metrics = pair_verification_metrics(
            val_embeddings_array,
            val_identities,
            max_negative_pairs=args.max_negative_pairs,
            target_far=args.target_far,
            seed=args.seed,
        )
        search_metrics = open_set_search_metrics(
            val_embeddings_array,
            val_identities,
            target_unknown_far=args.target_far,
            seed=args.seed,
        )
        val_metrics = {
            "pair_verification": pair_metrics,
            "open_set_search": search_metrics,
        }
        recall = float(pair_metrics["recall_at_target_far"])
        improved = recall > best_recall
        if improved:
            best_recall = recall
            epochs_without_improvement = 0
            checkpoint = {
                "model": model.state_dict(),
                "head": head.state_dict(),
                "class_names": class_names,
                "embedding_dim": 512,
                "model_name": "tiny_vit_21m_224",
                "epoch": epoch + 1,
                "seed": args.seed,
                "val_fraction": args.val_fraction,
                "target_far": args.target_far,
                "validation_metrics": val_metrics,
                "input": {
                    "size": 224,
                    "channels": "RGB",
                    "mean": [0.485, 0.456, 0.406],
                    "std": [0.229, 0.224, 0.225],
                },
            }
            torch.save(checkpoint, args.output / "best.pt")
            (args.output / "validation_metrics.json").write_text(
                json.dumps(val_metrics, indent=2) + "\n",
                encoding="utf-8",
            )
        else:
            epochs_without_improvement += 1
        scheduler.step()
        result = {
            "epoch": epoch + 1,
            "train_loss": round(mean_loss, 6),
            "validation": val_metrics,
            "best_recall_at_target_far": round(best_recall, 6),
            "improved": improved,
            "elapsed_seconds": round(time.monotonic() - started, 1),
            "learning_rates": [group["lr"] for group in optimizer.param_groups],
        }
        if device.type == "cuda":
            result["peak_cuda_memory_mb"] = round(
                torch.cuda.max_memory_allocated(device) / 1024**2,
                1,
            )
            torch.cuda.reset_peak_memory_stats(device)
        print(json.dumps(result), flush=True)
        if epochs_without_improvement >= args.patience:
            print(json.dumps({"early_stopping": True, "patience": args.patience}), flush=True)
            break


if __name__ == "__main__":
    main()
