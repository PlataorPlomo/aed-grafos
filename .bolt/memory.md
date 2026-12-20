# Project memory

## Product intent & audience

- Web app wrapping an existing C++ repository implementing a Prim + DFS route algorithm (route ordering over ~1,042 chests/points).
- Audience: users of the original algorithm who want to run/visualize it in the browser without touching the C++ source.
- Core requirement: adapt CSV coordinates to a map image; user communicates in Spanish.

## Brand personality & voice

- Technical, functional tool; neutral utilitarian UI, not brand-driven.

## Visual design & UX direction

- Map-centric interface: interactive map image with overlaid points; user picks the route start by clicking on the map.
- Outputs: route visualization (ordered visit sequence), point markers, stats panel.
- Map panel includes an image loader as fallback; prioritize legibility with ~1k overlapping points.
- Map rendering must preserve the full image: no cropping or distortion when resizing (fit within container, maintain aspect ratio).

## Decisions, constraints & rationale

- Hard constraint: never edit the repository's `.cpp` / `.hpp` files; web layer only consumes them.
- Data sources: read `ruta.csv` (final route order) and `datos/posiciones.csv` (original coordinates) directly — no duplicated/stale CSV copies.
- Algorithm flow: Prim builds the tree, DFS gives visit order; `ruta.csv` is the resulting order.
- Map image: still not available as a project file (only as chat attachment), so it can't be bundled yet. The app auto-loads `image.png` by default when present, no manual selection needed; manual upload remains as fallback, placeholder shown meanwhile.
- Coordinate adaptation uses a configurable scale mapping onto arbitrary image dimensions.
- Web build compiles successfully; original C++ project verified unmodified.

## Open questions & assumptions

- Pending: user must make the map available as a real project file (e.g. `image.png`) so it can be bundled; auto-load requires no manual selection once present.
- Assumed CSV formats/columns are stable; confirm parsing if the repo changes.
- Start-point selection via map click: assumed any point is valid as start — confirm any constraints.