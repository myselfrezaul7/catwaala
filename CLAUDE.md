# Claude Code Project Entry (Layer 1 Shim)

Canonical instructions live in [AGENTS.md](./AGENTS.md) (do not duplicate rules here).

1. Read `AGENTS.md` on turn 1 for stack, commands, invariants, and the progressive-disclosure routing table.
2. Load only the matching Layer 2 (`src/*/AGENTS.md`), Layer 3 (`docs/context/*.md`), and Layer 4 (`.agents/skills/*/SKILL.md`) files needed for your task.
3. Keep context fresh: run `npm run check:context` before finishing any structural change.
