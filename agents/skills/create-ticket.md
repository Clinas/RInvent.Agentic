# Skill: Create Ticket
How to create a new ticket in the system.

## Steps
1. **Identify**: Determine if the task is a `feature`, `fix`, or `refactor`.
2. **Assign ID**: Check `workflow/tickets/` to find the last `TKT-XXX` and increment it.
3. **Template**: Create a file `workflow/tickets/TKT-XXX.md`.
4. **Metadata**: Fill in the title, type, created date, and especially `affected_paths`.
5. **Commit**: `git add . && git commit -m "ticket: add TKT-XXX - description"`
