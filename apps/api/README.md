# DogPrint API

FastAPI service for dog registration, nose-image uploads, lost-dog reports, and sightings. Data is stored in SQLite by default, and uploaded images are stored outside the source tree. There is no configured biometric model: identification endpoints return `503 recognition_unavailable` rather than guessing an identity.

## Run locally

Requires Python 3.11 or newer and [uv](https://docs.astral.sh/uv/).
The API has been verified locally with CPython 3.15.2; `uv sync --extra dev` creates or syncs `.venv` and installs the runtime, test, and lint dependencies.

```bash
cd apps/api
uv sync --extra dev
uv run uvicorn app.main:app --app-dir src --reload
```

The API is available at `http://127.0.0.1:8000`; interactive docs are at `/docs`.

Configuration uses `DOGPRINT_` environment variables (see `.env.example`):

| Variable | Default | Description |
| --- | --- | --- |
| `DOGPRINT_DATABASE_URL` | `sqlite:///./data/dogprint.db` | SQLAlchemy database URL |
| `DOGPRINT_UPLOAD_DIRECTORY` | `./data/uploads` | Private local image storage directory |
| `DOGPRINT_MAX_UPLOAD_BYTES` | `10485760` | Maximum size of each nose image |
| `DOGPRINT_API_PREFIX` | `/api/v1` | Versioned route prefix |
| `DOGPRINT_CORS_ORIGINS` | `[]` | JSON array of allowed browser origins |

SQLite tables and the upload directory are created on startup. For production database changes, introduce migrations before evolving the schema.

## Workflows

- `GET /api/v1/health` — liveness check.
- `POST /api/v1/dogs`, `GET /api/v1/dogs/{dog_id}` — register and retrieve a dog.
- `POST /api/v1/dogs/{dog_id}/nose-images` — save a JPEG, PNG, or WebP nose image. Content signatures and the configured byte limit are checked; image quality and nose alignment are not.
- `POST /api/v1/lost-reports`, `GET /api/v1/lost-reports`, `PATCH /api/v1/lost-reports/{report_id}` — create, list, and update reports.
- `POST /api/v1/lost-reports/{report_id}/sightings` — record a sighting against an open report.
- `POST /api/v1/identification/search` — planned 1:N search; returns `503` until a validated model and threshold are configured.
- `POST /api/v1/identification/verify` — planned 1:1 verification; returns `503` until a validated model and threshold are configured.

Registration currently accepts an opaque `owner_id`; it does not authenticate callers or verify ownership. This API is a development foundation, not a production-ready public service. Add authentication, authorization, migrations, and deployment-level request limits before exposing real owner or biometric data.

## Tests and lint

```bash
cd apps/api
uv run pytest
uv run ruff check src tests
```
