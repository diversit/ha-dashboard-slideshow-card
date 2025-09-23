# Research: Home Assistant Dashboard Slideshow Card

## Custom Card Development

**Decision**: Use lit-element as the base for Home Assistant custom card
**Rationale**:
- Home Assistant frontend is built with lit-element
- Direct compatibility with HA card system
- Lightweight and performant
- Official recommendation for custom cards

**Alternatives Considered**:
- Raw Web Components: More boilerplate, less HA integration
- React/Vue: Requires additional bundling, larger bundle size
- Vanilla JS: Harder to maintain, no reactive updates

## Sections View Support

**Decision**: Implement `getGridOptions()` method for Sections view compatibility
**Rationale**:
- Required by HA 2025.8.3+ for Sections view
- Defines card layout options (columns, rows)
- Enables responsive dashboard layouts

**Implementation Pattern**:
```typescript
static getGridOptions() {
  return {
    columns: 4,
    min_columns: 3,
    rows: 3,
    min_rows: 2
  };
}
```

## Media Folder Access

**Decision**: Use Home Assistant's `/api/media_source/browse` endpoint
**Rationale**:
- Built-in authentication via HA
- Standard way to access media folders
- Automatic file discovery
- Supports /media/* paths

**Alternatives Considered**:
- Direct file system access: Not supported in browser
- External URLs: Requires CORS, authentication complexity
- HA file upload: Not suitable for existing photo collections

## Transition Implementation

**Decision**: Use CSS animations with custom utility for transition orchestration
**Rationale**:
- 60fps performance via GPU acceleration
- No external animation libraries needed (per user constraint)
- Full control over timing and effects
- Minimal bundle size impact

**Transition Types Implementation**:
1. **Fade**: CSS opacity transition
2. **Slide** (4 directions): CSS transform translateX/Y
3. **Zoom**: CSS transform scale
4. **Flip**: CSS transform rotateY/X
5. **Dissolve**: CSS clip-path animation
6. **Wipe**: CSS clip-path directional reveal
7. **Cross-fade**: Dual-layer opacity transition

**Custom Utility**: ~50 lines for transition state management

## Blurred Padding Background

**Decision**: Use CSS backdrop-filter with stretched background image
**Rationale**:
- Native browser support
- GPU accelerated
- No canvas manipulation needed
- Clean separation from main image

**Implementation Pattern**:
```typescript
// Pseudo-implementation
background: url(photo) center/cover;
filter: blur(20px);
transform: scale(1.1); // prevent blur edge artifacts
```

## Photo Format Support

**Decision**: Native browser image loading for JPEG, PNG, WEBP
**Rationale**:
- All formats supported natively in modern browsers
- No codec libraries needed
- Automatic format negotiation
- Lazy loading support via Intersection Observer

## State Management

**Decision**: Custom minimal state management using lit-element reactive properties
**Rationale**:
- lit-element provides reactive @property decorator
- No Redux/MobX needed for single component
- ~30 lines of state logic
- Follows HA card patterns

**State Structure**:
```typescript
@property() config: SlideshowConfig;
@property() photos: Photo[];
@property() currentIndex: number;
@property() isPlaying: boolean;
```

## Photo Ordering

**Decision**: Implement sorting utilities for 4 ordering modes
**Rationale**:
- Simple array sort functions (~40 lines total)
- No library needed
- Configurable via card config

**Ordering Modes**:
1. **Alphabetical**: `photos.sort((a,b) => a.name.localeCompare(b.name))`
2. **Random**: Fisher-Yates shuffle utility
3. **Date (newest)**: `photos.sort((a,b) => b.modified - a.modified)`
4. **Date (oldest)**: `photos.sort((a,b) => a.modified - b.modified)`

## Auto-Refresh Detection

**Decision**: Polling via `/api/media_source/browse` with change detection
**Rationale**:
- HA doesn't provide file system watch events
- Configurable poll interval (default: 30s)
- Compare file list hashes for change detection
- Manual refresh button for immediate update

**Implementation**: ~25 lines for poll logic with debouncing

## Bundle Size Optimization

**Decision**: Rollup with terser minification
**Rationale**:
- Standard HA custom card build tool
- Tree shaking for unused code
- Target: <100KB (estimated ~60-80KB with utilities)

**Build Configuration**:
- TypeScript compilation
- CSS minification
- No source maps in production
- Dynamic import for heavy transitions (if needed)

## Testing Approach

**Decision**: Web Test Runner with @open-wc/testing
**Rationale**:
- Standard for web components
- HA-compatible test environment
- Supports lit-element testing
- Visual regression via @web/test-runner-visual-regression

**Test Structure**:
- Unit tests: Transition logic, state management, utilities
- Integration tests: Card lifecycle, HA config updates
- Visual tests: Transition effects, theme variations

## Configuration Schema

**Decision**: Define TypeScript interface extending LovelaceCardConfig
**Rationale**:
- Type safety for config editor
- Automatic validation
- HA config UI integration

**Schema Definition**:
```typescript
interface SlideshowCardConfig extends LovelaceCardConfig {
  type: 'custom:slideshow-card';
  media_folder: string;
  transition: TransitionType;
  transition_duration: number; // ms
  display_duration: number; // ms
  ordering: 'alphabetical' | 'random' | 'date_newest' | 'date_oldest';
  border?: {
    enabled: boolean;
    color?: string;
    thickness?: number; // px
    style?: 'solid' | 'dashed' | 'dotted';
  };
  auto_refresh_interval?: number; // seconds
}
```

## Development Workflow

**Decision**: TDD with failing tests first, then implementation
**Rationale**:
- Constitutional requirement (Principle III)
- Prevents regressions
- Validates requirements before coding

**Workflow Steps**:
1. Write contract tests (config schema validation)
2. Write unit tests (utilities, state management)
3. Write integration tests (card lifecycle)
4. Implement to pass tests
5. Visual verification in HA dashboard
6. Performance profiling (60fps validation)

## Research Summary

**Key Findings**:
- All requirements achievable with minimal dependencies (lit-element only)
- Custom utilities preferred over libraries (~200 lines total for transitions, sorting, polling)
- Native browser APIs sufficient for all features
- Constitutional principles fully supported
- Estimated implementation: ~800-1000 lines including tests

**No Blockers Identified** - All technical approaches validated