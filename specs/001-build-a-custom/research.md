# Research: Photo Slideshow Dashboard Card

## Technical Stack Decisions

### 1. Home Assistant Custom Card Framework
**Decision**: Use `lit-element` (LitElement) as the base class

**Rationale**:
- Official HA recommendation for custom cards
- Lightweight web components framework
- Built-in reactive properties and templating
- TypeScript support out of the box
- Minimal bundle size impact

**Alternatives Considered**:
- Vanilla web components: More verbose, less developer experience
- React/Vue: Not HA-standard, larger bundle size, violates minimal dependencies constraint

### 2. CSS Transition Implementation
**Decision**: Pure CSS transitions using `@keyframes` and CSS classes

**Rationale**:
- GPU-accelerated (60fps performance)
- No JavaScript animation libraries needed (aligns with minimal dependencies)
- Browser-native support across Chrome, Firefox, Safari
- Declarative and maintainable

**Transitions to Implement**:
1. Fade: `opacity` transition
2. Slide Left: `transform: translateX(-100%)`
3. Slide Right: `transform: translateX(100%)`
4. Slide Up: `transform: translateY(-100%)`
5. Slide Down: `transform: translateY(100%)`
6. Zoom: `transform: scale()`
7. Flip: `transform: rotateY(180deg)`
8. Dissolve: Combination of `opacity` and slight `blur`
9. Wipe: `clip-path` animation
10. Cross-fade: Dual-layer opacity transition

**Alternatives Considered**:
- JavaScript animation libraries (GSAP, anime.js): Adds dependencies, unnecessary for CSS-capable effects
- Web Animations API: More complex, CSS sufficient for requirements

### 3. Image Format Support
**Decision**: Native browser support with format detection

**Rationale**:
- JPEG, PNG, WebP: Native browser support (all modern browsers)
- HEIC: Convert to supported format using browser's `createImageBitmap` or server-side conversion fallback
- No additional libraries needed for JPEG/PNG/WebP

**HEIC Handling**:
- Option A: Client-side using `heic2any` library (small, 15KB)
- Option B: Server-side conversion via HA integration
- **Chosen**: Option A - minimal client library acceptable for format conversion

**Alternatives Considered**:
- Heavy image processing libraries: Violates minimal dependencies
- Server-side only: Requires HA backend changes, less flexible

### 4. Network Storage Access
**Decision**: Use Home Assistant's media source integration

**Rationale**:
- HA provides media browsing API
- Handles authentication and path resolution
- Works with network shares (SMB, NFS) configured in HA
- No direct file system access needed

**API Pattern**:
```
/api/media_player_proxy/{entity_id}?media_content_id={path}
```

**Alternatives Considered**:
- Direct HTTP requests to network path: Security issues, CORS problems
- Custom HA integration: Over-engineered for card-only solution

### 5. Blurred Letterbox Background
**Decision**: CSS `backdrop-filter: blur()` with duplicated image layer

**Rationale**:
- Pure CSS solution (no canvas manipulation)
- Performant on modern browsers
- Automatic color matching from source image

**Implementation**:
- Layer 1: Scaled/stretched background image with blur filter
- Layer 2: Letterboxed foreground image (actual photo)

**Alternatives Considered**:
- Canvas-based blur: More complex, JavaScript-heavy
- Solid color background: Less visually appealing

### 6. Testing Framework
**Decision**: Web Test Runner with Playwright for visual tests

**Rationale**:
- HA community standard
- Supports visual regression testing
- Can run in real HA environment
- TypeScript compatible

**Test Strategy**:
- Unit tests: Card configuration, state management
- Integration tests: HA lifecycle (connectedCallback, setConfig, etc.)
- Visual tests: Screenshot comparison for each transition

**Alternatives Considered**:
- Jest: Not standard for HA custom cards
- Cypress: Heavier, slower for component testing

### 7. Build & Bundle
**Decision**: Rollup with TypeScript plugin

**Rationale**:
- HA standard build tool for custom cards
- Tree-shaking for minimal bundle
- TypeScript compilation built-in
- Plugin ecosystem for optimization

**Bundle Target**: ES2019 modules, <100KB compressed

**Alternatives Considered**:
- Webpack: More complex configuration
- Vite: Not HA standard, newer tooling

## Best Practices Research

### Home Assistant Card Development
- Register custom element: `customElements.define('slideshow-card', SlideshowCard)`
- Implement `setConfig(config)` for HA configuration
- Extend `LitElement` class
- Use `@customElement` decorator
- Provide `getConfigElement()` for visual editor
- Include `getStubConfig()` for default config

### Performance Optimization
- Lazy load images (IntersectionObserver)
- Preload next image in sequence
- Use `will-change: transform` sparingly
- RequestAnimationFrame for smooth transitions
- Debounce resize events

### TypeScript Patterns
- Interface for card configuration
- Strict null checks enabled
- Readonly properties where applicable
- Branded types for IDs and paths

## Integration Requirements

### Home Assistant APIs Used
1. `hass.callWS()` - WebSocket for media browsing
2. `hass.fetchWithAuth()` - Authenticated image fetching
3. `fireEvent()` - Config change events
4. Theme CSS variables - `var(--primary-color)`, etc.

### Configuration Schema
```typescript
interface SlideshowConfig {
  type: 'custom:slideshow-card';
  media_folder: string;
  transition: TransitionType;
  transition_duration: number; // ms
  display_duration: number; // ms
  show_border: boolean;
  auto_start: boolean;
}
```

## Risk Assessment

### Browser Compatibility
- **Risk**: HEIC support varies
- **Mitigation**: Include heic2any fallback, detect support

### Performance
- **Risk**: Large images may cause jank
- **Mitigation**: Image size limits, compression, lazy loading

### Network Reliability
- **Risk**: Slow/unreliable network storage
- **Mitigation**: Loading states, error boundaries, retry logic

### Bundle Size
- **Risk**: Exceeding 100KB limit
- **Mitigation**: Code splitting, minimal deps, tree shaking

## Dependencies Final List
**Required**:
- `lit-element` (~5KB) - HA card base
- `heic2any` (~15KB) - HEIC conversion
- `@types/home-assistant-js-websocket` - TypeScript types

**Development**:
- `@web/test-runner` - Testing
- `@web/test-runner-playwright` - Visual tests
- `rollup` - Bundler
- `typescript` - Compiler
- `eslint` + `prettier` - Code quality

**Total Runtime**: ~20KB (well under 100KB budget)