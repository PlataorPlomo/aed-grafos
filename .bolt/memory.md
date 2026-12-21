# Project memory

## Product intent & audience

- Web app wrapping an existing C++ repository implementing a Prim + DFS route algorithm (route ordering over ~1,042 chests/points).
- Audience: users of the original algorithm who want to run/visualize it in the browser without touching the C++ source.
- Core requirement: adapt CSV coordinates to the user's uploaded map image; user communicates in Spanish.

## Brand personality & voice

- Technical, functional tool; neutral utilitarian UI, not brand-driven.

## Visual design & UX direction

- Map-centric interface: interactive map image with overlaid points; user picks the route start by clicking on the map.
- Outputs: route visualization (ordered visit sequence), point markers with adapted coordinates shown per chest, stats panel, and CSV export.
- Map panel includes an image loader as fallback; prioritize legibility with ~1k overlapping points.
- Map rendering must preserve the full image: no cropping or distortion (fit within container, maintain aspect ratio, letterbox with margins when aspect ratios differ).

## Decisions, constraints & rationale

- Hard constraint: never edit the repository's `.cpp` / `.hpp` files; web layer only consumes them. (Integration work lives in the build/web layers.)
- Data sources: read `ruta.csv` (final route order) and `datos/posiciones.csv` (original coordinates) directly — no duplicated/stale CSV copies.
- Algorithm flow: Prim builds the tree, DFS gives visit order; `ruta.csv` is the resulting order.
- Coordinate reference: original CSV coordinates use a logical 2048×2048 canvas. When the user uploads a map image, the web reads its real width/height and transposes coordinates from 2048×2048 to the image's actual dimensions, preserving aspect ratio without cropping or distortion — mirroring the C++ `transponer_coordenadas` logic.
- `transponer_coordenadas.cpp` is integrated into the repository build as a separate executable (its own `main`) so it doesn't conflict with the main algorithm's `main` in the `Makefile`; both compile successfully.
- The web reproduces the transposition logic in JS in-browser (a static page cannot execute the local C++ binary); outputs match the C++ executable's published route output (verified: 1,042 adapted rows).
- Export: downloadable `ruta_adaptada.csv` with columns `orden, id, x, y, tipo, zona`, generated in the uploaded image's coordinate space; original CSVs remain untouched.
- Map click converts visual position back to original coordinate space before running Prim + DFS.
- Map image: app auto-loads `image.png` by default when present; manual upload remains as fallback, placeholder shown meanwhile.
- Original C++ project verified unmodified; web build compiles successfully.

## Open questions & assumptions

- Assumed CSV formats/columns are stable; confirm parsing if the repo changes.
- Start-point selection via map click: assumed any point is valid as start — confirm any constraints.
- Exported `ruta_adaptada.csv` column set inferred; confirm if more/fewer fields are needed.
- Assumed aspect-ratio-preserving scaling (not stretching) when transposing 2048×2048 → image dimensions; confirm whether the source tool stretches instead.