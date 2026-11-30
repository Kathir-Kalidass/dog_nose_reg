from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_session
from app.models import Dog, LostReport, NoseImage, Sighting
from app.schemas import (
    DogCreate,
    DogRead,
    LostReportCreate,
    LostReportRead,
    LostReportStatus,
    LostReportStatusUpdate,
    NoseImageRead,
    RecognitionUnavailableResponse,
    SightingCreate,
    SightingRead,
)

router = APIRouter()
SessionDep = Annotated[Session, Depends(get_session)]


@router.post("/dogs", response_model=DogRead, status_code=status.HTTP_201_CREATED)
def register_dog(payload: DogCreate, session: SessionDep) -> Dog:
    dog = Dog(**payload.model_dump())
    session.add(dog)
    session.commit()
    session.refresh(dog)
    return dog


@router.get("/dogs/{dog_id}", response_model=DogRead)
def get_dog(dog_id: str, session: SessionDep) -> Dog:
    dog = session.get(Dog, dog_id)
    if dog is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dog not found.")
    return dog


@router.post(
    "/dogs/{dog_id}/nose-images",
    response_model=NoseImageRead,
    status_code=status.HTTP_201_CREATED,
)
def add_nose_image(
    dog_id: str,
    request: Request,
    image: Annotated[UploadFile, File()],
    session: SessionDep,
) -> NoseImage:
    dog = session.get(Dog, dog_id)
    if dog is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dog not found.")

    storage = request.app.state.image_storage
    path, media_type, size_bytes = storage.save_nose_image(dog_id, image)
    nose_image = NoseImage(
        dog_id=dog_id,
        storage_path=str(path),
        media_type=media_type,
        size_bytes=size_bytes,
    )
    try:
        session.add(nose_image)
        session.commit()
        session.refresh(nose_image)
    except SQLAlchemyError:
        session.rollback()
        storage.remove(path)
        raise
    return nose_image


@router.post(
    "/lost-reports",
    response_model=LostReportRead,
    status_code=status.HTTP_201_CREATED,
)
def create_lost_report(
    payload: LostReportCreate,
    session: SessionDep,
) -> LostReport:
    if session.get(Dog, payload.dog_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dog not found.")

    report = LostReport(**payload.model_dump(), status=LostReportStatus.OPEN.value)
    session.add(report)
    session.commit()
    session.refresh(report)
    return report


@router.get("/lost-reports", response_model=list[LostReportRead])
def list_lost_reports(
    session: SessionDep,
    report_status: LostReportStatus | None = None,
) -> list[LostReport]:
    query = select(LostReport).order_by(LostReport.created_at.desc())
    if report_status is not None:
        query = query.where(LostReport.status == report_status.value)
    return list(session.scalars(query))


@router.patch("/lost-reports/{report_id}", response_model=LostReportRead)
def update_lost_report(
    report_id: str,
    payload: LostReportStatusUpdate,
    session: SessionDep,
) -> LostReport:
    report = session.get(LostReport, report_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lost report not found.")
    report.status = payload.status.value
    session.commit()
    session.refresh(report)
    return report


@router.post(
    "/lost-reports/{report_id}/sightings",
    response_model=SightingRead,
    status_code=status.HTTP_201_CREATED,
)
def add_sighting(
    report_id: str,
    payload: SightingCreate,
    session: SessionDep,
) -> Sighting:
    report = session.get(LostReport, report_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lost report not found.")
    if report.status != LostReportStatus.OPEN.value:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Sightings can only be added to open lost reports.",
        )

    sighting = Sighting(lost_report_id=report_id, **payload.model_dump())
    session.add(sighting)
    session.commit()
    session.refresh(sighting)
    return sighting


@router.post(
    "/identification/search",
    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
    responses={503: {"model": RecognitionUnavailableResponse}},
)
def search_lost_dog(image: Annotated[UploadFile, File()]) -> None:
    raise recognition_unavailable("1:N lost-dog search")


@router.post(
    "/identification/verify",
    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
    responses={503: {"model": RecognitionUnavailableResponse}},
)
def verify_registered_dog(
    dog_id: Annotated[str, Form()],
    image: Annotated[UploadFile, File()],
) -> None:
    raise recognition_unavailable("1:1 owner verification")


def recognition_unavailable(workflow: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={
            "code": "recognition_unavailable",
            "message": f"{workflow} is unavailable until a validated model is configured.",
        },
    )


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
