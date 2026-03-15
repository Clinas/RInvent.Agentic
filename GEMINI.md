# Reinvent App - Agent Management System

Este repositorio está diseñado para ser mantenido por agentes de IA bajo un sistema de roles y tickets.

## Agent Roles
Cuando actúes como un agente, identifica tu rol actual y lee las instrucciones correspondientes:
- **Architect**: `agents/roles/architect.md`
- **Developer**: `agents/roles/developer.md`
- **QA**: `agents/roles/qa.md`
- **Support**: `agents/roles/support.md`

## Workflow (Git-based)
El flujo de trabajo se basa en tickets inmutables en `workflow/tickets/` y el estado se deriva de Git:
1. **Backlog**: El archivo del ticket existe en `workflow/tickets/` pero no hay rama en Git.
2. **Active**: Existe una rama que incluye el ID del ticket (e.g., `feat/TKT-001-desc`).
3. **Review**: Hay un Pull Request abierto.
4. **Done**: El PR ha sido mergeado.

## Documentation Reference
- **Architecture**: `docs/architecture.md`
- **Project Map**: `docs/project-map.md`
- **Coding Standards**: `docs/coding-standards.md`

## Conflict Prevention
Antes de reclamar un ticket, usa la skill `agents/skills/check-conflicts.md` para evitar solapamientos en `affected_paths`.
