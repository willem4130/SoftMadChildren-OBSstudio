---
name: commit
description: Run checks, commit with AI message, and push
---

1. Review changes:
   ```bash
   git status
   git diff --stat
   ```

2. Generate commit message:
   - Start with verb (Add/Update/Fix/Remove/Refactor)
   - Be specific and concise (e.g., "Add positioning fix for 16:9 display")
   - Reference what changed (files/features)

3. Commit and push to **OBS-Soft Mad Children** repo:
   ```bash
   git add -A
   git commit -m "your generated message"
   git push
   ```

✅ All changes committed and pushed to GitHub.
