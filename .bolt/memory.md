# Project memory

## Product intent & audience

- Web app wrapping an existing C++ repository implementing a Prim + DFS route algorithm (route ordering over ~1,042 chests/points).
- Audience: users of the original algorithm who want to run/visualize it in the browser without touching the C++ source.
- Core requirement: adapt CSV coordinates to the map image; user communicates in Spanish.

## Brand personality & voice

- Technical, functional tool; neutral utilitarian UI, not brand-driven.

## Visual design & UX direction

- Map-centric interface: interactive map image with overlaid points; user picks the route start by clicking on the map.
- Outputs: route visualization (ordered visit sequence), point markers with adapted coordinates shown per chest, stats panel, and CSV export.
- No map upload UI: the file selector was removed entirely; prioritize legibility with ~1k overlapping points.
- Map rendering must preserve the full image: no cropping or distortion (fit within container, maintain aspect ratio, letterbox when aspect ratios differ).
- Zoom: route path is re-rendered at internal canvas resolution proportional to zoom level rather than scaling a pre-rasterized bitmap, so lines stay sharp at high zoom and remain aligned with markers/map as a single layer.

## Decisions, constraints & rationale

- Hard constraint: never edit the repository's `.cpp` / `.hpp` files; web layer only consumes them. (Integration work lives in the build/web layers.)
- Data sources: read `ruta.csv` (final route order) and `datos/posiciones.csv` (original coordinates) directly — no duplicated/stale CSV copies.
- Algorithm flow: Prim builds the tree, DFS gives visit order; `ruta.csv` is the resulting order.
- Coordinate reference: original CSV coordinates use a logical 2048×2048 canvas. Coordinates are transposed to the image's actual dimensions, preserving aspect ratio without cropping or distortion — mirroring the C++ `transponer_coordenadas` logic.
- `transponer_coordenadas.cpp` is integrated into the repository build as a separate executable (its own `main`) so it doesn't conflict with the main algorithm's `main` in the `Makefile`; both compile successfully.
- The web reproduces the transposition logic in JS in-browser (a static page cannot execute the local C++ binary); outputs match the C++ executable's published route output (verified: 1,042 adapted rows).
- Map is fixed to `mapa_2048.png` from the repository: bundled with the web build (via Vite) and auto-loaded at startup. It is the only map; manual upload/cropping options removed. Map is 2048×2048, so transposition is effectively 1:1.
- Export: downloadable `ruta_adaptada.csv` with columns `orden, id, x, y, tipo, zona`, generated in the map's coordinate space; original CSVs remain untouched.
- Map click converts visual position back to original coordinate space before running Prim + DFS.
- Original C++ project verified unmodified; web build compiles successfully.

## Open questions & assumptions

- Assumed CSV formats/columns are stable; confirm parsing if the repo changes.
- Start-point selection via map click: assumed any point is valid as start — confirm any constraints.
- Exported `ruta_adaptada.csv` column set inferred; confirm if more/fewer fields are needed.
- Assumed aspect-ratio-preserving scaling (not stretching) when transposing coordinates; confirm whether the source tool stretches instead.
- Since the map is now hard-coded, confirm behavior if `mapa_2048.png` is ever renamed or moved in the repo.
- Zoom-scale redraw resolution factor not yet confirmed optimal (perf vs. sharpness at very high zoom).