import os
import stat
from datetime import UTC, datetime
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

PNG_HEADER = b"\x89PNG\r\n\x1a\n"


@pytest.fixture
def client(tmp_path: Path):
    app = create_app(
        Settings(
            database_url=f"sqlite:///{tmp_path / 'test.db'}",
            upload_directory=tmp_path / "uploads",
            max_upload_bytes=1024,
        )
    )
    with TestClient(app) as test_client:
        yield test_client


def register_dog(client: TestClient) -> dict:
    response = client.post(
        "/api/v1/dogs",
        json={"owner_id": "owner-1", "name": "Milo", "breed": "Mixed"},
    )
    assert response.status_code == 201
    return response.json()


def test_health_and_dog_registration(client: TestClient) -> None:
    assert client.get("/api/v1/health").json() == {"status": "ok"}

    dog = register_dog(client)
    response = client.get(f"/api/v1/dogs/{dog['id']}")

    assert response.status_code == 200
    assert response.json()["name"] == "Milo"
    assert response.json()["owner_id"] == "owner-1"


def test_nose_image_upload_is_stored_with_generated_name(client: TestClient) -> None:
    dog = register_dog(client)
    response = client.post(
        f"/api/v1/dogs/{dog['id']}/nose-images",
        files={"image": ("../../nose.png", PNG_HEADER + b"test-image", "image/png")},
    )

    assert response.status_code == 201
    assert response.json()["media_type"] == "image/png"
    assert response.json()["size_bytes"] == len(PNG_HEADER + b"test-image")
    stored_files = list((client.app.state.image_storage.root / dog["id"]).iterdir())
    assert len(stored_files) == 1
    assert stored_files[0].name.endswith(".png")
    assert "nose.png" not in stored_files[0].name
    if os.name == "posix":
        assert stat.S_IMODE(stored_files[0].parent.stat().st_mode) == 0o700
        assert stat.S_IMODE(stored_files[0].stat().st_mode) == 0o600


def test_upload_rejects_mismatched_content_and_oversized_images(client: TestClient) -> None:
    dog = register_dog(client)
    wrong_type = client.post(
        f"/api/v1/dogs/{dog['id']}/nose-images",
        files={"image": ("nose.png", b"not an image", "image/png")},
    )
    oversized = client.post(
        f"/api/v1/dogs/{dog['id']}/nose-images",
        files={"image": ("nose.png", PNG_HEADER + b"x" * 2048, "image/png")},
    )

    assert wrong_type.status_code == 415
    assert oversized.status_code == 413


def test_lost_report_sightings_and_status_transitions(client: TestClient) -> None:
    dog = register_dog(client)
    report = client.post(
        "/api/v1/lost-reports",
        json={
            "dog_id": dog["id"],
            "last_seen_at": "2025-01-02T03:04:05+05:30",
            "last_seen_location": "Central park",
        },
    )
    assert report.status_code == 201
    assert datetime.fromisoformat(report.json()["last_seen_at"]).utcoffset() == UTC.utcoffset(
        datetime.now(UTC)
    )
    assert datetime.fromisoformat(report.json()["last_seen_at"]).hour == 21
    report_id = report.json()["id"]

    sighting = client.post(
        f"/api/v1/lost-reports/{report_id}/sightings",
        json={
            "observed_at": datetime.now(UTC).isoformat(),
            "location": "North gate",
            "notes": "Seen near the path",
        },
    )
    assert sighting.status_code == 201

    closed = client.patch(
        f"/api/v1/lost-reports/{report_id}",
        json={"status": "resolved"},
    )
    blocked_sighting = client.post(
        f"/api/v1/lost-reports/{report_id}/sightings",
        json={
            "observed_at": datetime.now(UTC).isoformat(),
            "location": "North gate",
        },
    )
    assert closed.status_code == 200
    assert closed.json()["status"] == "resolved"
    assert blocked_sighting.status_code == 409
    assert client.get("/api/v1/lost-reports?report_status=resolved").json()[0]["id"] == report_id


@pytest.mark.parametrize(
    "endpoint",
    ["/api/v1/identification/search", "/api/v1/identification/verify"],
)
def test_identification_never_claims_matches_without_a_model(
    client: TestClient,
    endpoint: str,
) -> None:
    form = {"dog_id": "registered-dog"} if endpoint.endswith("/verify") else {}
    response = client.post(
        endpoint,
        data=form,
        files={"image": ("nose.png", PNG_HEADER + b"test-image", "image/png")},
    )

    assert response.status_code == 503
    assert response.json()["detail"]["code"] == "recognition_unavailable"
    assert "validated model" in response.json()["detail"]["message"]
    operation = client.get("/openapi.json").json()["paths"][endpoint]["post"]
    assert "503" in operation["responses"]
