<!--
Sync Impact Report:
Version: 1.0.0 → 1.1.0
Modified Principles:
  - Principle I: Added minimum HA version requirement (2025.8.3)
Added Sections: N/A
Removed Sections: N/A
Templates Status:
  ✅ plan-template.md - Constitution Check section references this document
  ✅ spec-template.md - Requirement standards align with testing principles
  ✅ tasks-template.md - TDD workflow matches Principle III
  ✅ commands/*.md - All command files reviewed for consistency
Follow-up TODOs: None
-->

# HA Dashboard Slideshow Card Constitution

## Core Principles

### I. Home Assistant Integration First
Every feature must be designed for seamless Home Assistant integration. Components must follow Home Assistant card conventions, support the new Sections view type, and integrate with Home Assistant's state management. Custom elements must be registered properly and follow Lovelace card patterns. Integration testing in a real Home Assistant environment is mandatory before release.

**Minimum HA Version**: 2025.8.3 (required for Sections view and getGridOptions() support)

**Rationale**: This is a Home Assistant custom card - compatibility and proper integration are non-negotiable for user trust and functionality.

### II. Visual Preview & Testing
All visual features must be testable and previewable in Home Assistant. Changes to UI components require visual verification in the actual dashboard environment. Test cases must include examples for different section layouts, card configurations, and theme variations (light/dark mode).

**Rationale**: Dashboard cards are inherently visual - testing must validate the user experience, not just functionality.

### III. Test-First Development (NON-NEGOTIABLE)
TDD is mandatory: Tests are written first, user approves test coverage, tests fail, then implement. Red-Green-Refactor cycle strictly enforced. No production code without failing tests first. Integration tests must verify Home Assistant card lifecycle (creation, updates, removal).

**Rationale**: Ensures quality, prevents regressions, and validates requirements before implementation effort.

### IV. TypeScript & Type Safety
All code must be written in TypeScript with strict type checking enabled. Custom card configuration must be fully typed. Home Assistant entity types and state objects must use proper type definitions. No `any` types except when interfacing with untyped third-party libraries (must be documented).

**Rationale**: Type safety prevents runtime errors and improves maintainability for custom cards that interact with complex HA APIs.

### V. Performance & Browser Compatibility
Cards must render efficiently without blocking the UI thread. Support for modern browsers (Chrome, Firefox, Safari) is required. Animations and transitions must maintain 60fps. Image loading must be optimized for slideshow functionality. Bundle size should be minimized for fast dashboard loading.

**Rationale**: Dashboard performance directly impacts user experience - slow cards degrade the entire HA interface.

## Testing Standards

### Test Coverage Requirements
- Unit tests for all business logic and utilities
- Integration tests for Home Assistant card lifecycle
- Visual regression tests for UI components
- Configuration schema validation tests
- Theme compatibility tests (light/dark mode)

### Test Environment
- Tests must run in both isolated and Home Assistant environments
- Visual tests require actual HA dashboard preview
- Mock Home Assistant APIs only when necessary
- Test data must represent realistic dashboard scenarios
- Minimum HA version 2025.8.3 required for testing

## Development Workflow

### Implementation Process
1. Specification defines user requirements (no tech details)
2. Plan documents technical approach and research
3. Tests written first (must fail initially)
4. Implementation makes tests pass
5. Visual preview in Home Assistant required
6. Code review and type checking
7. Integration validation before merge

### Code Quality Gates
- TypeScript compiler passes with no errors
- All tests pass (unit, integration, visual)
- ESLint/Prettier formatting enforced
- Bundle size within limits (<100KB recommended)
- Home Assistant card validator passes
- Manual visual verification in HA dashboard
- Version compatibility check (HA 2025.8.3+)

### Documentation Requirements
- README with installation and configuration instructions
- Card configuration schema documentation
- Visual examples and screenshots
- Migration guides for breaking changes
- Home Assistant community forum integration
- Minimum HA version prominently documented

## Governance

### Amendment Process
Constitution changes require:
1. Documented rationale for the change
2. Impact assessment on existing features
3. Team approval (or project owner for solo projects)
4. Migration plan if principles change
5. Version increment following semantic versioning

### Versioning Policy
- **MAJOR**: Breaking changes to governance or principle removals
- **MINOR**: New principles added or expanded guidance
- **PATCH**: Clarifications, wording improvements, typo fixes

### Compliance
- All PRs must verify constitutional compliance
- Complexity and deviations must be justified in plan.md
- Regular audits to ensure adherence
- This constitution supersedes conflicting practices

**Version**: 1.1.0 | **Ratified**: 2025-09-23 | **Last Amended**: 2025-09-23