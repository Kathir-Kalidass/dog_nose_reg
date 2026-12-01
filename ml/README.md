# ML pipeline

This pipeline trains a 512-dimensional dog nose-print embedding model using TinyViT
with an ArcFace classification head. Identity folders are split before training:
the held-out dogs are never classes in the training head. The provided local
training archive has 38,636 images across 6,000 folders; its provenance and
whether every folder represents a verified dog identity have not been confirmed.
The images are used as model inputs as-is after resizing and normalization; this
embedding pipeline does not yet include nose detection, quality rejection, or
nostril-baseline alignment. It therefore assumes the dataset images are usable,
consistently framed nose-print crops.

## Setup

```bash
uv python install 3.12
uv sync --project ml --extra dev
```

For ONNX export and CPU runtime verification, also install the deployment extra:

```bash
uv sync --project ml --extra dev --extra deploy
```

The ML environment uses Python 3.12, independently of the FastAPI environment in
`apps/api/`.

## Create a dataset manifest

```bash
uv run --project ml python ml/build_manifest.py
```

Training images are expected under `dataset/dir_train/<identity>/*.jpg`.
The generated manifest records the deterministic identity-disjoint train and
validation assignments. The dataset and generated manifest remain local and are
ignored by Git.

## Train

```bash
uv run --project ml python ml/train.py \
  --pretrained --epochs 20 --batch-size 4 --accumulation-steps 8 --workers 4
```

This uses an effective batch size of 32 while keeping per-step GPU memory lower.
Use `--dry-run` to verify split sizes and device selection without training.
Checkpoints and validation metrics are written under `ml/checkpoints/`, which is
ignored by Git.

## Evaluate

The evaluator recomputes 1:1 pair-verification and 1:N open-set search metrics
on the identity-disjoint validation split, including recall at a target false
accept rate and unknown-dog rejection recall:

```bash
uv run --project ml python ml/evaluate.py \
  --checkpoint ml/checkpoints/best.pt
```

The supplied test pair CSV is under `dataset/test/test_data.csv`; images are
expected under `dataset/test/test/`. That CSV has no match labels, so the
evaluator reports only descriptive cosine-similarity statistics for those
pairs. It cannot provide accuracy or recall. Validation figures are not final
test-set performance, and the decision threshold must be validated on a
separate labeled identity-disjoint test set before deployment.
Unprovenanced checkpoints and feature files under `dataset/logs/` are excluded
from training.

## Export for deployment

After a checkpoint has been validated, export a backend-consumable ONNX model:

```bash
uv run --project ml --extra deploy python ml/export_onnx.py \
  --checkpoint ml/checkpoints/best.pt \
  --output ml/checkpoints/dogprint-embedding.onnx
```

The exporter verifies ONNX structure and CPU inference parity, and writes a JSON
sidecar containing input normalization, checkpoint hash, and validation
threshold metadata. The ONNX weights and sidecar are local artifacts, not Git
files. Keep inference in the Python backend; the mobile app should upload
captures to the API rather than embed the biometric model.
