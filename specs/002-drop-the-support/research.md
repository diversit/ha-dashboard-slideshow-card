# Research: Remove HEIC Support and Add Sections View Grid Sizing

## Technical Decisions

### 1. Home Assistant getGridOptions() API
**Decision**: Implement getGridOptions() method returning minimum grid size configuration

**Rationale**:
- HA 2025.8.3+ provides getGridOptions() API for Sections view cards
- Allows cards to specify preferred/minimum grid dimensions
- Returns object with `min_columns` and `min_rows` properties
- HA respects these constraints when rendering Sections view

**Implementation**:
```typescript
getGridOptions(): GridOptions {
  return {
    min_columns: 3,
    min_rows: 2
  };
}
```

**Alternatives Considered**:
- CSS-based sizing: Not compatible with Sections view grid system
- Fixed card dimensions: Doesn't adapt to grid, breaks layout
- Dynamic sizing only: No minimum enforcement, inconsistent UX

**References**:
- HA Sections view introduced in 2025.8
- getGridOptions() added in 2025.8.3
- Constitutional minimum: HA 2025.8.3

### 2. HEIC Format Removal Strategy
**Decision**: Complete removal of HEIC support and heic2any library

**Rationale**:
- HEIC adds complexity (~15KB library + conversion overhead)
- Limited browser support (Safari only natively)
- JPEG/PNG/WebP provide sufficient format coverage
- User requested simplification to common formats
- Bundle size reduction improves load time

**Removal Scope**:
- Remove heic2any from package.json dependencies
- Remove HEIC from ImageFormat enum
- Remove HEIC conversion utility functions
- Remove HEIC-related tests
- Update format detection to exclude .heic extension
- Update documentation to remove HEIC references

**Alternatives Considered**:
- Keep HEIC with feature flag: Adds conditional complexity
- Server-side conversion: Requires HA backend changes
- Browser-native only: Inconsistent across browsers

### 3. Image Format Detection Update
**Decision**: Filter formats to JPEG, PNG, WebP only

**Rationale**:
- Simplifies format detection logic
- Removes external conversion dependency
- All formats have native browser support
- Aligns with user requirements (FR-003)

**Updated Logic**:
```typescript
detectFormat(filename: string, mimeType?: string): ImageFormat | null {
  const ext = filename.split('.').pop()?.toLowerCase();

  if (ext === 'webp' || mimeType === 'image/webp') return 'webp';
  if (ext === 'png' || mimeType === 'image/png') return 'png';
  if (ext === 'jpg' || ext === 'jpeg' || mimeType === 'image/jpeg') return 'jpeg';

  return null; // Unsupported format
}
```

**Alternatives Considered**:
- Maintain HEIC detection but skip: Unnecessary code maintenance
- Add SVG support: Out of scope for photo slideshow
- Support all browser formats: JPEG/PNG/WebP sufficient

### 4. Grid Sizing Behavior
**Decision**: Preferred minimum with graceful degradation

**Rationale**:
- getGridOptions() specifies preferred/minimum size (2×3)
- HA may provide smaller grid space in some layouts
- Card adapts to available space if grid < 2×3
- No error states for small grids per FR-012

**Behavior Matrix**:
| Grid Space | Card Behavior |
|------------|---------------|
| ≥ 2×3 | Use minimum 2 rows × 3 columns |
| < 2×3 | Use all available space (graceful) |
| Resizable | Respect user resize, maintain min if possible |

**Alternatives Considered**:
- Hard minimum (error if too small): Poor UX
- No minimum (always flexible): Inconsistent sizing
- Fixed size only: Not responsive to dashboard layout

### 5. Version Compatibility
**Decision**: Require HA 2025.8.3 minimum (constitutional requirement)

**Rationale**:
- getGridOptions() introduced in 2025.8.3
- Sections view stable in 2025.8+
- Constitutional minimum version: 2025.8.3
- No backward compatibility needed per FR-011

**Version Detection**:
- Card metadata specifies minimum HA version
- HA validates version before loading card
- No runtime version checking needed

**Alternatives Considered**:
- Polyfill for older versions: Violates FR-011
- Dual mode (with/without grid sizing): Unnecessary complexity
- Feature detection: HA version check sufficient

## Implementation Impact Analysis

### Code Changes Required
**Removal (HEIC)**:
- Delete HEIC conversion utilities (~50 lines)
- Remove HEIC case from format detection
- Update ImageFormat type (remove 'heic')
- Remove heic2any import statements
- Delete HEIC-related tests (~30 lines)
- Update documentation (remove HEIC mentions)

**Addition (Grid Sizing)**:
- Add getGridOptions() method (~5 lines)
- Add GridOptions interface (~5 lines)
- Add grid sizing tests (~20 lines)
- Update visual tests for grid layouts

**Net Impact**: ~50 lines removed, ~30 lines added = **-20 lines total**

### Dependency Changes
**Remove**:
- heic2any (~15KB runtime)

**Add**:
- None (getGridOptions uses HA built-in API)

**Bundle Size Impact**: -15KB (~15% reduction from current 20KB deps)

### Test Coverage Impact
**Remove**:
- HEIC conversion tests
- HEIC format detection tests
- HEIC error handling tests

**Add**:
- getGridOptions() contract tests
- Grid sizing integration tests
- Format filtering tests (verify HEIC excluded)
- Graceful degradation tests (grid < 2×3)

**Net Test Count**: Remove ~5 test files, add ~4 test files

## Best Practices

### Grid Sizing API Usage
- Return static object (no dynamic calculation needed)
- Document minimum size in card README
- Test with various Sections view layouts
- Verify graceful degradation

### Format Filtering
- Silent skipping of unsupported formats (per FR-008)
- No error UI for HEIC files
- Continue to next supported file
- Log warnings for debugging (not user-facing)

### Breaking Change Communication
- Document HEIC removal in CHANGELOG
- Add migration note: "HEIC no longer supported"
- Recommend converting HEIC to JPEG/PNG
- Bump card major version (breaking change)

## Risk Assessment

### Compatibility Risks
- **Risk**: Users on HA < 2025.8.3 cannot use card
- **Mitigation**: Document minimum version prominently, version check

### Format Support Risks
- **Risk**: Users with HEIC-only photo libraries see no images
- **Mitigation**: Clear documentation, silent skipping per FR-008

### Grid Sizing Risks
- **Risk**: Minimum size too large for some dashboards
- **Mitigation**: Graceful degradation per FR-012, use available space

### Migration Risks
- **Risk**: Existing HEIC users lose functionality
- **Mitigation**: Breaking change notice, conversion guidance

## Dependencies Final List
**Removed**:
- heic2any (~15KB)

**Remaining**:
- lit-element (~5KB) - HA card base
- @types/home-assistant-js-websocket - TypeScript types

**Total Runtime**: ~5KB (75% reduction from 20KB)