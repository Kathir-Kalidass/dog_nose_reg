# DogPrint AI

Dog nose-print registration and identification project. The repository is a monorepo so the mobile app, API, browser portal, and ML work can evolve independently while sharing one Git history.

## Project layout

- `apps/mobile/`: React Native + Expo iOS and Android application.
- `apps/api/`: FastAPI backend for dog records, nose-image uploads, lost-dog reports, and sightings.
- `apps/web/`: responsive browser demo for dog profiles, nose-photo review, and lost-dog reports.
- `ml/`: dataset audit, training, evaluation, and inference code.
- `dataset/`, model weights, feature arrays, and training outputs are local-only and ignored by Git.

## Mobile development

```bash
npm install
npm run mobile:start
```

The mobile app is versioned independently in `apps/mobile/app.json`. Use `npm run mobile:lint` and `npm run mobile:typecheck` before committing app changes.

Run the browser portal from the repository root with `python3 -m http.server 4173 --directory apps/web`, then open `http://localhost:4173`.

The mobile app stores profiles and reports in local session state; the browser portal stores demo records in local browser storage. Neither client is connected to the API. Recognition inference is not implemented: search and verification remain unavailable until a trained model and validated threshold are connected. The API has no authentication, so do not use real owner or biometric data.
