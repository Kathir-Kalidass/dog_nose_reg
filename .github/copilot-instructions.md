# Repository Status

This is a monorepo. The Expo/React Native mobile app is in `apps/mobile/`; `apps/api/` contains the FastAPI registration, image-upload, and lost-dog reporting foundation, while `apps/web/` is the future website boundary. ML training and evaluation belong in `ml/`. The mobile app is not yet connected to the API; recognition inference and the website are not implemented. Local dataset archives in `dataset/` are intentionally ignored by Git.

# Planned System

The project documents describe a dog nose-print biometric system for registration and lost-dog identification. The mobile client uses React Native, TypeScript, Expo, and Expo Router; keep inference on the Python backend for the first version. The planned system is:

1. Capture and upload smartphone images from the React Native app.
2. Detect and align the dog's nose and nostrils on the backend, using YOLO-style detection.
3. Reject unusable images based on blur, lighting, and nose size.
4. Align the image using the nostril baseline.
5. Extract a 512-dimensional embedding with TinyViT and ArcFace training.
6. Compare embeddings with cosine similarity and FAISS:
   - 1:1 verification for owner/registered-dog matching.
   - 1:N search for lost-dog identification.
   - Learned-threshold unknown-dog rejection and duplicate detection.
7. Expose registration, lost-dog search, owner verification, and evaluation workflows through the app and a web portal.

Treat the project papers and synopsis in `docs/` as reference requirements, not as executable documentation. The local training archive currently has 38,636 JPGs in 6,000 identity folders; `test.zip` has 4,000 JPGs and an image-pair CSV with no visible labels. Inspect provenance, labels, and split semantics before training or reporting metrics. Do not infer identity-match accuracy from an unlabeled test pair list.

# Build, Test, and Lint

From the repository root:

- Start Expo: `npm run mobile:start`
- Lint mobile app: `npm run mobile:lint`
- Type-check mobile app: `npm run mobile:typecheck`

For the API, run `cd apps/api && uv run pytest` and `uv run ruff check src tests`. There are no ML test commands until that project is implemented.

# Repository Layout and Conventions

- `README.md`: project overview and current implementation status.
- `apps/mobile/`: Expo Router screens in `src/app/`; keep reusable components, API clients, and state outside route files.
- `apps/api/`: FastAPI REST service; keep ML inference behind a stable API rather than loading models in the mobile client.
- `apps/web/`: future web portal, consuming the same API as mobile.
- `ml/`: image audit, detection/alignment, embedding training, matching, and evaluation.
- `docs/`: project proposals, presentations, and review documents. Selected external papers and the identity-bearing team synopsis are ignored by explicit filename; check document contents before publishing other paperwork.
- `.gitignore`: excludes local datasets, archives, model weights, embeddings/indexes, training outputs, React Native/Expo build files, and local secrets. Preserve these exclusions.
- Never commit datasets, model weights, trained artifacts, API keys, keystores, Google Services configuration, or local configuration unless the repository explicitly establishes a secure workflow for them.

# Working with This Repository

- Keep planned architecture and implemented architecture separate. A missing implementation must not be described as a working feature.
- Keep the API as the shared boundary for mobile, web, and the recognition pipeline; its current registration/report endpoints have no authentication and must not be exposed with real owner or biometric data.
- Use Expo Router file-based routing for mobile navigation. Expo camera previews must be stopped when the scanner route is not focused.
- Any biometric or identity-matching implementation must preserve a clear distinction between nose detection/alignment, quality assessment, embedding generation, index/search, and unknown-identity handling.
- Build evaluation splits by dog identity and keep validation identities/images isolated from training as required by the chosen open-set or closed-set protocol. Never tune a match threshold on the final test set.
- The app must report `Unknown Dog — Registration Required` when a match does not meet the validated threshold; do not silently assign the nearest identity.
- Use project terminology consistently: `nose-print`, `nostril-baseline alignment`, `512-dimensional embedding`, `cosine similarity`, `FAISS`, `1:1 verification`, `1:N search`, and `unknown-dog rejection`.
