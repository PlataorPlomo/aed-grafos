# Project memory

## Product intent & audience

- Web app wrapping an existing C++ repository implementing a Prim + DFS route algorithm (route ordering over ~1,042 chests/points).
- Audience: users of the original algorithm who want to run/visualize it in the browser without touching the C++ source.
- Core requirement: adapt CSV coordinates to a map image; user communicates in Spanish.

## Brand personality & voice

- Technical, functional tool; neutral utilitarian UI, not brand-driven.

## Visual design & UX direction

- Map-centric interface: interactive map image with overlaid points; user picks the route start by clicking on the map.
- Outputs: route visualization (ordered visit sequence), point markers, stats panel, and CSV export.
- Map panel includes an image loader as fallback; prioritize legibility with ~1k overlapping points.
- Map rendering must preserve the full image: no cropping or distortion (fit within container, maintain aspect ratio, letterbox with margins when aspect ratios differ).

## Decisions, constraints & rationale

- Hard constraint: never edit the repository's `.cpp` / `.hpp` files; web layer only consumes them.
- Data sources: read `ruta.csv` (final route order) and `datos/posiciones.csv` (original coordinates) directly — no duplicated/stale CSV copies.
- Algorithm flow: Prim builds the tree, DFS gives visit order; `ruta.csv` is the resulting order.
- Coordinate projection: uses the image's real rendered box (width/height + margins), scales `ruta.csv` coordinates to image pixels preserving aspect ratio; no cropping/distortion.
- Export: downloadable `ruta_adaptada.csv` with columns `orden, id, x, y, tipo, zona`; original CSVs remain untouched.
- Map click converts visual position back to original coordinate space before running Prim + DFS.
- Map image: app auto-loads `image.png` by default when present; manual upload remains as fallback, placeholder shown meanwhile.
- Web build compiles successfully; original C++ project verified unmodified.

## Open questions & assumptions

- Assumed CSV formats/columns are stable; confirm parsing if the repo changes.
- Start-point selection via map click: assumed any point is valid as start — confirm any constraints.
- Exported `ruta_adaptada.csv` column set (`orden, id, x, y, tipo, zona`) inferred; confirm if more/fewer fields are needed.