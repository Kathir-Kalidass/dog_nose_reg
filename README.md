# DogPrint AI

Dog nose-print registration and identification project. The repository is a monorepo so the mobile app, API, future website, and ML work can evolve independently while sharing one Git history.

## Project layout

- `apps/mobile/`: React Native + Expo Android application.
- `apps/api/`: FastAPI backend for dog records, nose-image uploads, lost-dog reports, and sightings.
- `apps/web/`: reserved for a future browser portal; it will consume the same API.
- `ml/`: dataset audit, training, evaluation, and inference code.
- `dataset/`, model weights, feature arrays, and training outputs are local-only and ignored by Git.

## Mobile development

```bash
npm install
npm run mobile:start
```

The mobile app is versioned independently in `apps/mobile/app.json`. Use `npm run mobile:lint` and `npm run mobile:typecheck` before committing app changes.

The mobile screens currently use local session state and are not connected to the API. Recognition inference is not implemented: search and verification return an unavailable response until a trained model and validated threshold are connected. The API has no authentication and must not be exposed publicly with real owner or biometric data.
