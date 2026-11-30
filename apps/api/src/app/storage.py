import os
from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status

IMAGE_SIGNATURES = {
    "image/jpeg": (b"\xff\xd8\xff", ".jpg"),
    "image/png": (b"\x89PNG\r\n\x1a\n", ".png"),
    "image/webp": (b"RIFF", ".webp"),
}


class ImageStorage:
    def __init__(self, root: Path, max_bytes: int) -> None:
        self.root = root
        self.max_bytes = max_bytes

    def save_nose_image(self, dog_id: str, upload: UploadFile) -> tuple[Path, str, int]:
        supported = IMAGE_SIGNATURES.get(upload.content_type or "")
        if supported is None:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="Upload a JPEG, PNG, or WebP image.",
            )

        directory = self.root / dog_id
        directory.mkdir(parents=True, exist_ok=True)
        if os.name == "posix":
            directory.chmod(0o700)
        destination = directory / f"{uuid4()}{supported[1]}"
        temporary_path: Path | None = None
        total_bytes = 0
        prefix = bytearray()

        try:
            with NamedTemporaryFile(mode="wb", dir=directory, delete=False) as temporary:
                temporary_path = Path(temporary.name)
                while chunk := upload.file.read(64 * 1024):
                    if len(prefix) < 12:
                        prefix.extend(chunk[: 12 - len(prefix)])
                    total_bytes += len(chunk)
                    if total_bytes > self.max_bytes:
                        raise HTTPException(
                            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                            detail=f"Image exceeds the {self.max_bytes}-byte upload limit.",
                        )
                    temporary.write(chunk)

            signature, _ = supported
            valid_signature = prefix.startswith(signature) and (
                upload.content_type != "image/webp" or prefix[8:12] == b"WEBP"
            )
            if not valid_signature:
                raise HTTPException(
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    detail="Image contents do not match the declared media type.",
                )
            if total_bytes == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="The uploaded image is empty.",
                )

            temporary_path.replace(destination)
            temporary_path = None
            return destination, upload.content_type, total_bytes
        finally:
            if temporary_path is not None:
                temporary_path.unlink(missing_ok=True)

    @staticmethod
    def remove(path: Path) -> None:
        path.unlink(missing_ok=True)
