# Skill: Start Development
How to claim a ticket and begin coding.

## Steps
1. **List Tickets**: Search in `workflow/tickets/` for tickets without a corresponding branch.
2. **Conflict Check**: Run the `check-conflicts` skill for the chosen ticket.
3. **Create Branch**: `git checkout -b <type>/TKT-XXX-<slug>`
4. **Push**: `git push -u origin <branch>` to mark it as active.
