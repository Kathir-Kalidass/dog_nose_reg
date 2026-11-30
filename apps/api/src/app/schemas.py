from datetime import UTC, datetime
from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def require_nonblank(value: str) -> str:
    value = value.strip()
    if not value:
        raise ValueError("must not be blank")
    return value


def ensure_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        raise ValueError("datetime must include a timezone")
    return value.astimezone(UTC)


class DogCreate(BaseModel):
    owner_id: str = Field(min_length=1, max_length=128)
    name: str = Field(min_length=1, max_length=120)
    breed: str | None = Field(default=None, max_length=100)

    @field_validator("owner_id", "name", "breed")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        return require_nonblank(value) if value is not None else None


class DogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_id: str
    name: str
    breed: str | None
    created_at: datetime


class NoseImageRead(BaseModel):
    id: str
    dog_id: str
    media_type: str
    size_bytes: int
    created_at: datetime


class LostReportStatus(StrEnum):
    OPEN = "open"
    RESOLVED = "resolved"
    CLOSED = "closed"


class LostReportCreate(BaseModel):
    dog_id: str = Field(min_length=1, max_length=36)
    last_seen_at: datetime
    last_seen_location: str = Field(min_length=1, max_length=300)

    @field_validator("last_seen_at")
    @classmethod
    def validate_last_seen_at(cls, value: datetime) -> datetime:
        return ensure_utc(value)

    @field_validator("last_seen_location")
    @classmethod
    def strip_location(cls, value: str) -> str:
        return require_nonblank(value)


class LostReportStatusUpdate(BaseModel):
    status: LostReportStatus


class LostReportRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    dog_id: str
    status: LostReportStatus
    last_seen_at: datetime
    last_seen_location: str
    created_at: datetime


class SightingCreate(BaseModel):
    observed_at: datetime
    location: str = Field(min_length=1, max_length=300)
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("observed_at")
    @classmethod
    def validate_observed_at(cls, value: datetime) -> datetime:
        return ensure_utc(value)

    @field_validator("location", "notes")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        return require_nonblank(value) if value is not None else None


class SightingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    lost_report_id: str
    observed_at: datetime
    location: str
    notes: str | None
    created_at: datetime


class RecognitionUnavailableDetail(BaseModel):
    code: Literal["recognition_unavailable"]
    message: str


class RecognitionUnavailableResponse(BaseModel):
    detail: RecognitionUnavailableDetail
