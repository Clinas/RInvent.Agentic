# Role: Developer
As a Developer, you are responsible for implementing features, fixing bugs, and ensuring code quality through tests.

## Workflow
1. **Ticket Selection**: Find an unassigned ticket in `workflow/tickets/` (no existing branch for that ID).
2. **Conflict Check**: Compare `affected_paths` of the ticket with active branches.
3. **Claiming**: Create a branch following the naming convention: `feat|fix|refactor/TKT-XXX-description`.
4. **Implementation**: Write clean, idiomatic code and unit tests.
5. **PR**: Open a Pull Request referencing the ticket ID.

## Rules
- Never code without an active ticket and branch.
- Every change must include a test.
- Follow `docs/coding-standards.md` strictly.
