# Repository Status

The root `README.md` is a placeholder. There is not yet application/backend source code, a dependency manifest, a test suite, or CI configuration. Local dataset archives are under `dataset/` and are intentionally ignored by Git. Do not assume that the planned app, API, or model pipeline is implemented.

# Planned System

The project documents describe a dog nose-print biometric system for registration and lost-dog identification. The selected client direction is a React Native Android app using TypeScript; keep inference on the Python backend for the first version. The planned system is:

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

There are no runnable build, test, or lint commands yet:

- No React Native/Expo or Python dependency manifest is present.
- No test runner or lint configuration is present.
- No CI workflow is present.

Do not invent or recommend framework commands until corresponding configuration exists. Once introduced, document the actual commands for the app, backend, ML evaluation, and an individual test.

# Repository Layout and Conventions

- `README.md`: project placeholder; expand it from implemented functionality rather than copying a proposal verbatim.
- `docs/`: project proposals, presentations, and review documents. Selected external papers and the identity-bearing team synopsis are ignored by explicit filename; check document contents before publishing other paperwork.
- `.gitignore`: excludes local datasets, archives, model weights, embeddings/indexes, training outputs, React Native/Expo build files, and local secrets. Preserve these exclusions.
- Never commit datasets, model weights, trained artifacts, API keys, keystores, Google Services configuration, or local configuration unless the repository explicitly establishes a secure workflow for them.

# Working with This Repository

- Keep planned architecture and implemented architecture separate. A missing implementation must not be described as a working feature.
- Keep the initial backend as a clear API boundary for the React Native client and recognition pipeline; avoid introducing separate services before the single backend is working.
- Any biometric or identity-matching implementation must preserve a clear distinction between nose detection/alignment, quality assessment, embedding generation, index/search, and unknown-identity handling.
- Build evaluation splits by dog identity and keep validation identities/images isolated from training as required by the chosen open-set or closed-set protocol. Never tune a match threshold on the final test set.
- The app must report `Unknown Dog — Registration Required` when a match does not meet the validated threshold; do not silently assign the nearest identity.
- Use project terminology consistently: `nose-print`, `nostril-baseline alignment`, `512-dimensional embedding`, `cosine similarity`, `FAISS`, `1:1 verification`, `1:N search`, and `unknown-dog rejection`.
