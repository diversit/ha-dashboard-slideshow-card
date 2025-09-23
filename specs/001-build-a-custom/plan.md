
# Implementation Plan: Home Assistant Dashboard Slideshow Card

**Branch**: `001-build-a-custom` | **Date**: 2025-09-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-build-a-custom/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Build a custom Home Assistant dashboard card that displays a slideshow of photos from the Home Assistant media folder. The card supports configurable transitions (Fade, Slide, Zoom, Flip, Dissolve, Wipe), playback controls (Play/Pause/Previous/Next), and customization options including border styling, photo ordering, and display timing. The card integrates with Home Assistant's new Sections view and automatically detects new photos added to the media folder.

## Technical Context
**Language/Version**: TypeScript (latest with strict mode enabled)
**Primary Dependencies**: lit-element (HA card base) - minimal libraries per user constraint, prefer custom utilities
**Storage**: N/A (uses Home Assistant media folder system)
**Testing**: Web Test Runner (HA standard), visual testing in live HA dashboard
**Target Platform**: Modern browsers (Chrome, Firefox, Safari) via Home Assistant dashboard
**Project Type**: single (custom web component)
**Performance Goals**: 60fps for all transitions and animations, <100KB bundle size, non-blocking UI thread
**Constraints**: Must work with Home Assistant 2025.8.3+ (Sections view support), minimal external dependencies (write custom utilities), CSS-only transitions, HA Sections view compatibility
**Scale/Scope**: Single custom card component with ~10-15 configuration options, 10 transition types, 3 image formats (JPEG/PNG/WebP), 4 photo ordering modes

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Principle I: Home Assistant Integration First**
- ✅ Custom card follows Lovelace card patterns
- ✅ Supports Sections view (requires HA 2025.8.3+)
- ✅ Integrates with HA media folder system
- ✅ Proper custom element registration required

**Principle II: Visual Preview & Testing**
- ✅ All transitions testable in HA dashboard
- ✅ Light/dark theme support required
- ✅ Visual verification in actual HA environment mandatory

**Principle III: Test-First Development**
- ✅ TDD mandatory - tests written first
- ✅ Red-Green-Refactor cycle enforced
- ✅ HA card lifecycle tests required

**Principle IV: TypeScript & Type Safety**
- ✅ TypeScript with strict mode enabled
- ✅ Full type coverage for card configuration
- ✅ HA entity types properly defined

**Principle V: Performance & Browser Compatibility**
- ✅ 60fps for all transitions/animations
- ✅ <100KB bundle size target
- ✅ Modern browser support (Chrome, Firefox, Safari)
- ✅ Optimized image loading for slideshow

**Initial Assessment**: PASS - All constitutional principles align with feature requirements

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure]
```

**Structure Decision**: Option 1 (Single project) - This is a custom web component for Home Assistant, not a standalone web/mobile application

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/bash/update-agent-context.sh claude`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- Contract validation tests for configuration schema [P]
- Type definitions and interfaces [P]
- Utility implementations (transitions, ordering, media API) [P]
- Main card component implementation
- Configuration editor component
- Integration tests from user stories
- Visual regression tests for transitions

**Ordering Strategy**:
- TDD order: Tests before implementation
- Layer order: Types → Utils → Components → Integration
- Mark [P] for parallel execution where no dependencies exist

**Task Categories**:
1. **Setup** (2 tasks): Project init, dependencies
2. **Types & Contracts** (3 tasks): TypeScript interfaces, schema validation tests
3. **Utilities** (6 tasks): Transition engine, ordering, media API (test-first for each)
4. **Components** (8 tasks): Main card, editor, controls (test-first)
5. **Integration** (5 tasks): User story validation, visual tests
6. **Polish** (3 tasks): Theme support, performance optimization, documentation

**Estimated Output**: 27 numbered, ordered tasks in tasks.md

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [x] Phase 3: Tasks generated (/tasks command) - 29 tasks in tasks.md
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved (via /clarify command)
- [x] Complexity deviations documented (none required)

---

## Artifacts Generated

### Phase 0 Outputs
- ✅ **research.md**: Technical decisions for all unknowns resolved
  - Custom card approach with lit-element
  - Media API integration pattern
  - Transition implementation strategy
  - State management approach
  - Minimal dependencies philosophy

### Phase 1 Outputs
- ✅ **data-model.md**: Complete entity definitions
  - SlideshowCardConfig with full validation rules
  - BorderConfig nested structure
  - Photo entity with metadata
  - SlideshowState runtime model
  - Type definitions for all enums

- ✅ **contracts/card-config.schema.json**: JSON Schema for configuration validation
  - All required/optional fields defined
  - Validation rules (min/max, patterns)
  - Default values specified
  - Enum constraints for all choices

- ✅ **contracts/media-api.contract.md**: Home Assistant Media API contract
  - Browse endpoint specification
  - Resolve endpoint specification
  - Request/response schemas
  - 6 contract test cases defined
  - Error handling scenarios

- ✅ **quickstart.md**: Complete user story validation guide
  - 8 user story validation scenarios
  - Edge case validation steps
  - Performance validation criteria
  - Installation instructions
  - Configuration examples
  - Troubleshooting guide

- ✅ **CLAUDE.md**: Updated agent context
  - TypeScript with strict mode
  - lit-element dependency
  - Custom web component project type
  - Performance targets documented

### Ready for Next Phase
- **Phase 3**: Run `/tasks` command to generate tasks.md with ~27 ordered tasks
- **Implementation**: TDD approach with tests first, then implementation
- **Validation**: Execute quickstart.md scenarios for acceptance

---
*Based on Constitution v1.1.0 - See `.specify/memory/constitution.md`*
