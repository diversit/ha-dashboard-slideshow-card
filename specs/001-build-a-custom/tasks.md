# Tasks: Home Assistant Dashboard Slideshow Card

**Input**: Design documents from `/specs/001-build-a-custom/`
**Prerequisites**: plan.md, research.md, data-model.md, contracts/, quickstart.md

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Extract: TypeScript, lit-element, Web Test Runner, single project structure
2. Load design documents:
   → data-model.md: 4 entities (SlideshowCardConfig, BorderConfig, Photo, SlideshowState)
   → contracts/: 2 contracts (card-config.schema.json, media-api.contract.md)
   → quickstart.md: 8 user stories + edge cases
3. Generate tasks by category:
   → Setup: project init, dependencies, build config
   → Tests: contract tests, unit tests for utilities
   → Core: types, utilities (transitions, ordering, media API), components
   → Integration: card lifecycle, visual tests
   → Polish: performance validation, documentation
4. Apply TDD rules:
   → All tests before implementation
   → Mark [P] for parallel (different files)
   → Dependencies block parallel execution
5. Number tasks sequentially (T001-T029)
6. Validate: All contracts tested, all entities typed, all stories covered
7. Return: SUCCESS (29 tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Phase 3.1: Setup & Configuration
- [ ] T001 Initialize TypeScript project with package.json, tsconfig.json (strict mode), and .gitignore
- [ ] T002 Install dependencies: lit-element, @web/test-runner, @open-wc/testing, typescript, rollup, terser
- [ ] T003 [P] Configure build tooling: rollup.config.js for bundling, with terser minification and <100KB target
- [ ] T004 [P] Configure linting: ESLint + Prettier for TypeScript, enforce Home Assistant code style

## Phase 3.2: Type Definitions & Contracts (Tests First) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

- [ ] T005 [P] Contract test for card-config.schema.json validation in tests/contract/config-schema.test.ts
- [ ] T006 [P] Contract test for media API browse endpoint in tests/contract/media-api-browse.test.ts
- [ ] T007 [P] Contract test for media API resolve endpoint in tests/contract/media-api-resolve.test.ts
- [ ] T008 [P] Unit test for transition utilities in tests/unit/transitions.test.ts (all 10 transition types)
- [ ] T009 [P] Unit test for ordering utilities in tests/unit/ordering.test.ts (4 ordering modes)
- [ ] T010 [P] Unit test for media API client in tests/unit/media-api.test.ts (browse, resolve, error handling)

## Phase 3.3: Core Type Definitions (ONLY after contract tests are failing)
- [ ] T011 [P] Define TypeScript interfaces in src/types.ts (SlideshowCardConfig, BorderConfig, Photo, SlideshowState, all enums)
- [ ] T012 [P] Create HA card type definitions in src/types/ha-types.ts (LovelaceCardConfig, HomeAssistant, GridOptions)

## Phase 3.4: Utility Implementations (ONLY after unit tests are failing)
- [ ] T013 [P] Implement transition utilities in src/utils/transitions.ts (10 transition types: fade, slide_*, zoom, flip, dissolve, wipe, cross-fade)
- [ ] T014 [P] Implement ordering utilities in src/utils/ordering.ts (alphabetical, random, date_newest, date_oldest)
- [ ] T015 [P] Implement media API client in src/utils/media-api.ts (browse, resolve, photo filtering, error handling)
- [ ] T016 [P] Implement blurred background utility in src/utils/blur-background.ts (CSS-based blur for letterboxing)

## Phase 3.5: Main Card Component (Tests First)
- [ ] T017 Integration test for card lifecycle in tests/integration/card-lifecycle.test.ts (creation, config updates, removal)
- [ ] T018 Integration test for slideshow playback in tests/integration/slideshow-playback.test.ts (play, pause, next, prev)
- [ ] T019 Integration test for auto-refresh in tests/integration/auto-refresh.test.ts (poll interval, new photos)
- [ ] T020 Implement main card component in src/slideshow-card.ts (extends LitElement, custom element registration, getGridOptions for Sections view)
- [ ] T021 Implement card state management in src/slideshow-card.ts (SlideshowState, photo loading, playback controls)
- [ ] T022 Implement auto-refresh logic in src/slideshow-card.ts (polling, change detection, manual refresh button)

## Phase 3.6: Card Editor Component
- [ ] T023 Integration test for config editor in tests/integration/card-editor.test.ts (field validation, schema compliance)
- [ ] T024 Implement config editor in src/editor/card-editor.ts (visual config UI for all card options)

## Phase 3.7: Visual & Theme Testing
- [ ] T025 [P] Visual regression test for all transitions in tests/visual/transitions.visual.test.ts (60fps validation)
- [ ] T026 [P] Visual test for light/dark theme support in tests/visual/theme.visual.test.ts
- [ ] T027 [P] Visual test for border styles in tests/visual/border.visual.test.ts (solid, dashed, dotted)

## Phase 3.8: Polish & Documentation
- [ ] T028 Performance validation: run bundle size check (<100KB), profile transitions (60fps), memory leak test (1000 cycles)
- [ ] T029 Update README.md with installation instructions, configuration examples, troubleshooting guide, and HA version requirement (2025.8.3+)

## Dependencies

**Setup blocks everything**:
- T001-T004 must complete before any other tasks

**Tests before implementation (TDD)**:
- T005-T010 (contract/unit tests) before T011-T016 (types/utilities)
- T017-T019 (integration tests) before T020-T022 (card implementation)
- T023 before T024 (editor test before implementation)

**Type dependencies**:
- T011-T012 (types) before T013-T016 (utilities that use types)
- T013-T016 (utilities) before T020-T022 (card that uses utilities)

**Sequential card development**:
- T020 → T021 → T022 (all modify src/slideshow-card.ts)

**Everything before polish**:
- T001-T027 before T028-T029

## Parallel Execution Examples

### Parallel Group 1: Setup (after T001-T002)
```bash
# Launch T003-T004 together (different config files):
Task: "Configure build tooling: rollup.config.js for bundling, with terser minification and <100KB target"
Task: "Configure linting: ESLint + Prettier for TypeScript, enforce Home Assistant code style"
```

### Parallel Group 2: Contract & Unit Tests (after setup)
```bash
# Launch T005-T010 together (all test files, independent):
Task: "Contract test for card-config.schema.json validation in tests/contract/config-schema.test.ts"
Task: "Contract test for media API browse endpoint in tests/contract/media-api-browse.test.ts"
Task: "Contract test for media API resolve endpoint in tests/contract/media-api-resolve.test.ts"
Task: "Unit test for transition utilities in tests/unit/transitions.test.ts (all 10 transition types)"
Task: "Unit test for ordering utilities in tests/unit/ordering.test.ts (4 ordering modes)"
Task: "Unit test for media API client in tests/unit/media-api.test.ts (browse, resolve, error handling)"
```

### Parallel Group 3: Types (after tests fail)
```bash
# Launch T011-T012 together (different type files):
Task: "Define TypeScript interfaces in src/types.ts (SlideshowCardConfig, BorderConfig, Photo, SlideshowState, all enums)"
Task: "Create HA card type definitions in src/types/ha-types.ts (LovelaceCardConfig, HomeAssistant, GridOptions)"
```

### Parallel Group 4: Utilities (after types, before card)
```bash
# Launch T013-T016 together (independent utility files):
Task: "Implement transition utilities in src/utils/transitions.ts (10 transition types)"
Task: "Implement ordering utilities in src/utils/ordering.ts (4 ordering modes)"
Task: "Implement media API client in src/utils/media-api.ts (browse, resolve, error handling)"
Task: "Implement blurred background utility in src/utils/blur-background.ts (CSS-based blur)"
```

### Parallel Group 5: Visual Tests (after card implementation)
```bash
# Launch T025-T027 together (different visual test files):
Task: "Visual regression test for all transitions in tests/visual/transitions.visual.test.ts (60fps validation)"
Task: "Visual test for light/dark theme support in tests/visual/theme.visual.test.ts"
Task: "Visual test for border styles in tests/visual/border.visual.test.ts (solid, dashed, dotted)"
```

## User Story Coverage

### Story 1: Display Slideshow from Media Folder
- T015 (media API client)
- T020 (card component)
- T021 (state management)

### Story 2: Transition Effects
- T008 (transition tests)
- T013 (transition utilities)
- T020-T021 (card with transitions)
- T025 (visual transition tests)

### Story 3: Playback Controls
- T018 (playback integration test)
- T021 (controls implementation)

### Story 4: Border Styling
- T023-T024 (config editor)
- T027 (border visual tests)

### Story 5: Photo Ordering
- T009 (ordering tests)
- T014 (ordering utilities)
- T021 (ordering in card)

### Story 6: Aspect Ratio Handling
- T016 (blur background utility)
- T020 (aspect ratio rendering)

### Story 7: Auto-Refresh New Photos
- T019 (auto-refresh test)
- T022 (auto-refresh implementation)

### Story 8: Theme Support
- T026 (theme visual tests)
- T020 (theme CSS variables)

## Edge Case Coverage

### Invalid Media Path
- T007 (media API error handling test)
- T015 (media API client error handling)

### Empty Folder
- T015 (empty response handling)
- T021 (empty state display)

### Unsupported Format
- T015 (format filtering in media API client)

### Single Photo
- T021 (single photo state handling)

### Large Photo
- T021 (loading state display)

## File Structure (Generated by Tasks)

```
ha-dashboard-slideshow-card/
├── src/
│   ├── slideshow-card.ts          # T020-T022
│   ├── types.ts                   # T011
│   ├── types/
│   │   └── ha-types.ts            # T012
│   ├── utils/
│   │   ├── transitions.ts         # T013
│   │   ├── ordering.ts            # T014
│   │   ├── media-api.ts           # T015
│   │   └── blur-background.ts     # T016
│   └── editor/
│       └── card-editor.ts         # T024
├── tests/
│   ├── contract/
│   │   ├── config-schema.test.ts      # T005
│   │   ├── media-api-browse.test.ts   # T006
│   │   └── media-api-resolve.test.ts  # T007
│   ├── unit/
│   │   ├── transitions.test.ts        # T008
│   │   ├── ordering.test.ts           # T009
│   │   └── media-api.test.ts          # T010
│   ├── integration/
│   │   ├── card-lifecycle.test.ts     # T017
│   │   ├── slideshow-playback.test.ts # T018
│   │   ├── auto-refresh.test.ts       # T019
│   │   └── card-editor.test.ts        # T023
│   └── visual/
│       ├── transitions.visual.test.ts # T025
│       ├── theme.visual.test.ts       # T026
│       └── border.visual.test.ts      # T027
├── package.json                   # T001
├── tsconfig.json                  # T001
├── rollup.config.js              # T003
├── .eslintrc.js                  # T004
└── README.md                     # T029
```

## Validation Checklist
*Checked before task execution*

- [x] All contracts have corresponding tests (T005-T007)
- [x] All entities have type definitions (T011)
- [x] All tests come before implementation (TDD enforced)
- [x] Parallel tasks are truly independent (different files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] All user stories covered (8 stories mapped to tasks)
- [x] All edge cases handled (5 cases mapped to tasks)
- [x] Constitutional compliance: TDD, TypeScript strict, performance targets, HA integration

## Notes
- [P] tasks = different files, no dependencies, can run in parallel
- Verify tests **fail** before implementing (TDD requirement)
- Commit after each task or logical group
- Card component (T020-T022) is sequential - same file
- Total: 29 tasks, ~12 can run in parallel groups
- Estimated completion: 2-3 days for experienced developer