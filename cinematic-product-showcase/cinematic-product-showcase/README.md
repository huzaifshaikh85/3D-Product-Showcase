# FORME — Cinematic 3D Product Showcase

A responsive multi-product showcase demo using HTML, CSS, Three.js, GSAP and ScrollTrigger.

## Run it
Do not open `index.html` directly with `file://`; ES modules need an HTTP server.

**VS Code:** Open this folder, install Live Server, right-click `index.html`, then choose **Open with Live Server**.

**Python:** From this folder run `python -m http.server 5500`, then visit `http://localhost:5500`.

## Included
- Three selectable products: AURA ONE phone, SONIC PRO headphones, PULSE S watch
- Procedurally generated 3D models (no GLB download required)
- Pointer-responsive 3D rotation and floating motion
- GSAP intro timeline, scroll parallax and reveal animations
- Responsive desktop/mobile layout
- Demo bag notification (not a real cart or checkout)

## Notes
Internet is required for Three.js, GSAP and Google Fonts CDN imports. The 3D models are stylized geometric prototypes, not photorealistic manufacturer CAD models. Prices and product details are sample content; replace them before publishing.
