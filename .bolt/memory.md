# Project memory

## Product intent & audience

- Web app wrapping an existing C++ repository that implements a Prim + DFS route algorithm (route-ordering over ~1,042 chests/points).
- Audience: users of the original algorithm who want to run/visualize it in a browser without touching the C++ source.
- Core requirement: adapt CSV coordinates to the size of a user-supplied map image (image is not bundled; loaded at runtime).

## Brand personality & voice

- Technical, functional tool; not inferred as brand-driven. Neutral utilitarian UI.

## Visual design & UX direction

- Map-centric interface: interactive map image with points overlaid; user picks the route start by clicking on the map.
- Outputs: route visualization (ordered visit sequence), point markers, and stats panel.
- Image loader/selector so any map image size works; coordinates scaled to actual image dimensions.
- Prioritize legibility with many overlapping points (~1k) on the map.

## Decisions, constraints & rationale

- Hard constraint: never edit the repository's `.cpp` / `.hpp` files; web layer only consumes them.
- Data sources: read `ruta.csv` (final route order) and `datos/posiciones.csv` (original coordinates) directly — no duplicated/stale CSV copies in the web app.
- Algorithm flow used: Prim builds the tree, DFS gives visit order; `ruta.csv` is the resulting order.
- Coordinate adaptation uses a configurable scale so coordinates map onto arbitrary image dimensions.
- Web build compiles successfully; original C++ project verified unmodified.

## Open questions & assumptions

- Assumed the attached map image lives outside the project (loaded by user at runtime) — confirm if it should be bundled.
- Assumed CSV formats/columns are stable; confirm parsing if the repo changes.
- Start-point selection via map click: assumed any point is valid as start — confirm any constraints.