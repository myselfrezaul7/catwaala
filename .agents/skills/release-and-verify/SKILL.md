---
name: release-and-verify
description: Pre-commit verification, context freshness check, PLAN.md update, and git commit/push workflow for Catwaala.
---

# Release & Verification Playbook

## 1. Run Automated Verification
1. Context freshness & anti-drift check: `npm run check:context`
2. TypeScript strict check: `npm run typecheck` (`npx tsc --noEmit`)
3. Production Next.js + PWA build: `npm run build`
   - Or run all three sequentially via `npm run verify`.

> Windows PowerShell 5.1 note: Chain commands with `;` rather than `&&` if invoking raw PowerShell commands.

## 2. Update Tracking & Check Working Tree
- Mark completed tasks as `[DONE]` in `PLAN.md` when working from a tracked phase.
- Run `git status` and `git diff --stat` to confirm no stray temporary files, logs, or secrets are staged.

## 3. Commit & Push Convention
- Commit with descriptive `[T3: ...]` message, e.g.:
  `git commit -m "[T3: short description]"`
- Push to the current branch without force push:
  `git push origin main`
- Verify clean tree with `git status` and explicitly state in the final user response whether changes were **committed and pushed** (including commit hash).
