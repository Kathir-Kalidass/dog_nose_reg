import json
from pathlib import Path

from dogprint.data import write_manifest


def main() -> None:
    summary = write_manifest(
        Path("ml/features/train_manifest.csv"),
        Path("dataset/dir_train"),
    )
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
