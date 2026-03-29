# MEMORY.md

Private working memory for this repo.

## Current Goal

- Collapse the project into a single `Signal Atlas` application.
- Use the real New Orleans source materials and the generated Orleans Parish map asset.
- Treat the current pass as a productization pass, not a concept-comparison pass.

## Important Inputs

- Main generated data module: `signal-atlas-data.js`
- Atlas build script: `scripts/build_signal_atlas_assets.py`
- Canonical local geography source:
  - Orleans Parish TIGER/Line faces polygons
- Key local feed families already normalized:
  - WWOZ Livewire
  - local Substacks
  - local newsrooms
  - local food/culture magazines

## UI Priorities

- One theme only
- Bottom-positioned filters
- Zoomable and pannable map
- Fullscreen map mode
- Clear source provenance and recency throughout

## Branching Note

- Preserve the current working Atlas snapshot on `min_working` before the larger refactor.
