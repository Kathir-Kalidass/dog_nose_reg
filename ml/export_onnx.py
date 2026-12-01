import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
import torch
from dogprint.model import NoseEmbeddingModel


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Export a trained embedding model to ONNX")
    parser.add_argument("--checkpoint", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--opset", type=int, default=17)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.checkpoint.is_file():
        raise FileNotFoundError(f"Checkpoint not found: {args.checkpoint}")

    checkpoint = torch.load(args.checkpoint, map_location="cpu", weights_only=False)
    model = NoseEmbeddingModel(model_name=checkpoint["model_name"], pretrained=False)
    model.load_state_dict(checkpoint["model"])
    model.eval()

    example = torch.randn(2, 3, 224, 224)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    torch.onnx.export(
        model,
        example,
        args.output,
        export_params=True,
        opset_version=args.opset,
        do_constant_folding=True,
        input_names=["images"],
        output_names=["embedding"],
        dynamic_axes={
            "images": {0: "batch_size"},
            "embedding": {0: "batch_size"},
        },
        dynamo=False,
    )

    onnx_model = onnx.load(args.output)
    onnx.checker.check_model(onnx_model)
    session = ort.InferenceSession(
        str(args.output),
        providers=["CPUExecutionProvider"],
    )
    single_image = torch.randn(1, 3, 224, 224)
    with torch.inference_mode():
        expected = model(example).numpy()
        expected_single = model(single_image).numpy()
    actual = session.run(["embedding"], {"images": example.numpy()})[0]
    actual_single = session.run(["embedding"], {"images": single_image.numpy()})[0]
    max_absolute_error = float(
        max(
            np.max(np.abs(expected - actual)),
            np.max(np.abs(expected_single - actual_single)),
        )
    )
    cosine_similarity = float(
        np.mean(
            np.concatenate(
                [
                    np.sum(expected * actual, axis=1)
                    / (
                        np.linalg.norm(expected, axis=1)
                        * np.linalg.norm(actual, axis=1)
                    ),
                    np.sum(expected_single * actual_single, axis=1)
                    / (
                        np.linalg.norm(expected_single, axis=1)
                        * np.linalg.norm(actual_single, axis=1)
                    ),
                ]
            )
        )
    )
    if not np.allclose(expected, actual, rtol=1e-3, atol=1e-4) or not np.allclose(
        expected_single,
        actual_single,
        rtol=1e-3,
        atol=1e-4,
    ):
        raise RuntimeError(
            "ONNX CPU output did not match PyTorch "
            f"(max absolute error: {max_absolute_error:.6g})"
        )

    metrics = checkpoint.get("validation_metrics", {})
    validation = checkpoint.get("validation_metrics", {})
    metadata = {
        "format": "onnx",
        "model_name": checkpoint["model_name"],
        "embedding_dim": checkpoint["embedding_dim"],
        "checkpoint_sha256": sha256(args.checkpoint),
        "model_sha256": sha256(args.output),
        "input": checkpoint["input"],
        "validation_metrics": metrics,
        "recommended_thresholds": {
            "pair_verification": validation.get("pair_verification", {}).get("threshold"),
            "open_set_unknown_rejection": validation.get("open_set_search", {}).get(
                "threshold"
            ),
        },
        "onnx_runtime_check": {
            "provider": "CPUExecutionProvider",
            "max_absolute_error": max_absolute_error,
            "mean_cosine_similarity": cosine_similarity,
        },
        "warning": (
            "Validation thresholds are provisional. Establish deployment thresholds "
            "using a separate, labeled, identity-disjoint calibration/evaluation set."
        ),
    }
    args.output.with_suffix(".json").write_text(
        json.dumps(metadata, indent=2) + "\n",
        encoding="utf-8",
    )
    print(json.dumps(metadata["onnx_runtime_check"], indent=2))


if __name__ == "__main__":
    main()
