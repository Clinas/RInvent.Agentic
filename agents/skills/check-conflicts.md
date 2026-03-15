# Skill: Check Conflicts
Preventing overlapping developments.

## Steps
1. **Identify Paths**: Read `affected_paths` from the current ticket.
2. **List Active Branches**: `git branch -r` to see what others are working on.
3. **Inspect Active Tickets**: Read `workflow/tickets/` for each active branch ID.
4. **Compare**: If another ticket's `affected_paths` overlap, notify the user/architect.
