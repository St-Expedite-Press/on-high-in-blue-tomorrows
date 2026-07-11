# SKILLS.md — Signal Atlas task routing

Task class → which procedure in `PROCESSES.md` to run, and which gate proves it
done. The steps live in `PROCESSES.md`; this is the map.

| Task class | Procedure | Gate |
|---|---|---|
| Set up the repo from a fresh clone | 1. First-run setup | App serves on `:3000` and renders map + grid + rail |
| Refresh or regenerate the runtime data | 2. Data refresh (`npm run pipeline`) | Console reports counts, then `npm run smoke` green |
| Change UI logic, layout, or interaction | 3. UI change → smoke loop | `npm run smoke` green |
| Add or adjust controlled vocabulary (places, types, lenses, windows) | Edit `src/schema/atlas-taxonomy.js`, then 3 | `npm run smoke` green |
| Add or edit a seeded Mixtape | Edit `MIXTAPE_SEEDS` in `src/atlas-mixtapes.js`, then 3 | `npm run smoke` green (Mixtape detail nav) |
| Verify a change is actually done | 4. Gate | `npm run smoke` exits 0, no console errors |
| Update screenshots or diagrams | 5. Demo-surface upkeep | Assets regenerated from live UI; README/AGENTS updated together |
| Prepare a destructive rewrite | 6. Change discipline | Checkpoint/branch preserved before the change |

Gate honesty is a non-negotiable: if `npm run smoke` fails, the task is not done,
regardless of how the code reads. Report the failure with its output.

Flavor emphasis (front-end + data): front-end work is proven by the browser gate
(`npm run smoke`) and visual QA against the running app; data work is proven by
deterministic, inspectable regeneration of `signal-atlas-data.js` plus the same
browser gate. Never fabricate feed records to make a surface look fuller — the
flat substrate is a known state, not a thing to paper over.
