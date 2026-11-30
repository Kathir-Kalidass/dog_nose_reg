# DogPrint web portal

A responsive, browser-based DogPrint experience for the dog registry, nose-print photo review, and lost-dog report workflow.

## Run locally

From the repository root:

```bash
python3 -m http.server 4173 --directory apps/web
```

Open `http://localhost:4173`. The portal is plain HTML, CSS, and JavaScript; no build step or added package dependencies are required.

## Demo behavior and limitations

- Dog profiles and lost-dog reports are saved in the current browser's local storage.
- The scanner can preview a selected image but does not upload it, assess image quality, align a nose-print, or infer an identity.
- Recognition is unavailable until a validated backend model and threshold exist. The demo never assigns a nearest identity.
- There is no authentication or protected biometric storage. Do not use real owner or biometric data.
