# Data Model: Remove HEIC Support and Add Sections View Grid Sizing

## Modified Entities

### 1. ImageFormat (Enum) - MODIFIED
**Purpose**: Defines supported image formats (reduced from 4 to 3)

**Values** (UPDATED):
- `'jpeg'` - JPEG/JPG format
- `'png'` - PNG format
- `'webp'` - WebP format
- ~~`'heic'`~~ - **REMOVED**

**Type Definition**:
```typescript
type ImageFormat = 'jpeg' | 'png' | 'webp';
```

**Changes**:
- Removed 'heic' from union type
- No conversion logic needed
- All formats natively supported in browsers

### 2. PhotoItem (Model) - MODIFIED
**Purpose**: Represents a single photo in the slideshow

**Fields** (UPDATED):
- `id: string` - Unique identifier (file path hash)
- `url: string` - Authenticated media URL
- `filename: string` - Original filename
- `format: ImageFormat` - JPEG | PNG | WebP (HEIC removed)
- `loaded: boolean` - Preload status
- `aspectRatio: number` - Width/height ratio

**Validation Rules**:
- `format`: Must be one of 3 valid ImageFormat values (not 4)
- HEIC files filtered out during loading
- No conversion step required

### 3. SlideshowConfig (Configuration) - UNCHANGED
**Purpose**: User-provided card configuration stored in HA config

**Fields**:
- `type: 'custom:slideshow-card'` (required, const)
- `media_folder: string` (required) - Network storage path
- `transition: TransitionType` (required) - Selected transition effect
- `transition_duration: number` (optional, default: 500) - Transition time in ms
- `display_duration: number` (optional, default: 5000) - Photo display time in ms
- `show_border: boolean` (optional, default: false) - Border visibility
- `auto_start: boolean` (optional, default: true) - Auto-play on load

**No Changes**: Configuration schema remains the same

## New Entities

### 4. GridOptions (Interface) - NEW
**Purpose**: Specifies minimum grid dimensions for Sections view layout

**Fields**:
- `min_columns: number` - Minimum column span (value: 3)
- `min_rows: number` - Minimum row span (value: 2)

**Type Definition**:
```typescript
interface GridOptions {
  min_columns: number;
  min_rows: number;
}
```

**Constraints**:
- `min_columns`: Fixed at 3 (per requirements)
- `min_rows`: Fixed at 2 (per requirements)
- Values are constants, not user-configurable

**Usage**:
```typescript
getGridOptions(): GridOptions {
  return {
    min_columns: 3,
    min_rows: 2
  };
}
```

### 5. SlideshowCard (Component) - MODIFIED
**Purpose**: Main custom element that renders the slideshow card

**Properties** (UPDATED):
- `hass: HomeAssistant` - HA instance (injected)
- `config: SlideshowConfig` - Card configuration
- `currentIndex: number` - Current photo index in sequence
- `photos: PhotoItem[]` - Loaded photo list (HEIC filtered)
- `isPlaying: boolean` - Slideshow play state
- `isLoading: boolean` - Loading state
- `error: string | null` - Error message if any

**New Methods**:
- `getGridOptions(): GridOptions` - Returns grid sizing configuration

**Modified Behavior**:
- Photo loading filters HEIC files (skips silently)
- No HEIC conversion logic
- Format detection excludes HEIC extension

## Removed Entities

### ~~HEIC Conversion Utilities~~ - DELETED
**Removed**:
- `convertHeicToJpeg(blob: Blob): Promise<Blob>` - No longer needed
- HEIC detection in format detection logic
- heic2any library import

**Impact**:
- ~50 lines of conversion code removed
- ~15KB bundle size reduction
- No conversion overhead at runtime

## Data Flow Changes

### 1. Photo Loading Phase (MODIFIED)
```
Read media_folder from config
  → Call HA media source API
  → Fetch image list
  → Filter by format (JPEG/PNG/WebP only) ← CHANGED: HEIC excluded
  → Create PhotoItem[] array (no HEIC items)
  → Preload first image
  → Initialize slideshow state
```

**Change**: HEIC files silently filtered out during media list processing

### 2. Format Detection (MODIFIED)
```
Check file extension (.jpg, .jpeg, .png, .webp)
  ↓
  HEIC extension? → Skip file (return null) ← NEW
  ↓
  Supported format? → Return format type
  ↓
  Unknown format? → Skip file (return null)
```

**Change**: HEIC detection removed, returns null for .heic files

### 3. Grid Sizing Flow (NEW)
```
HA Sections view requests card dimensions
  ↓
  Call getGridOptions()
  ↓
  Return { min_columns: 3, min_rows: 2 }
  ↓
  HA applies minimum if grid space available
  ↓
  Otherwise: Use available space (graceful degradation)
```

## Relationships Diagram (UPDATED)

```
SlideshowCard (1) ← NEW: implements getGridOptions()
  ├── has → SlideshowConfig (1)
  ├── has → SlideshowState (1)
  ├── has → PhotoItem[] (many) ← MODIFIED: HEIC excluded
  └── returns → GridOptions (1) ← NEW

SlideshowConfig (unchanged)
  ├── contains → TransitionType (1)
  └── references → media_folder (string)

PhotoItem ← MODIFIED
  └── has → ImageFormat (1) ← UPDATED: 3 values (was 4)

GridOptions ← NEW
  ├── min_columns: 3
  └── min_rows: 2
```

## Validation Rules Summary (UPDATED)

| Field | Required | Type | Constraints | Changed |
|-------|----------|------|-------------|---------|
| ImageFormat | N/A | enum | 'jpeg' \| 'png' \| 'webp' | ✅ Removed 'heic' |
| PhotoItem.format | Yes | ImageFormat | One of 3 enum values | ✅ Updated |
| GridOptions.min_columns | Yes | number | Fixed value: 3 | ✅ New |
| GridOptions.min_rows | Yes | number | Fixed value: 2 | ✅ New |

## Error States (UPDATED)

### ~~HEIC Conversion Error~~ - REMOVED
- No longer applicable

### UnsupportedFormatSkipped - NEW
- **Trigger**: HEIC or other unsupported file encountered
- **Data**: `{ filename: string, format: string }`
- **Recovery**: Skip file silently, continue to next (per FR-008)
- **User Impact**: None (silent handling)

### GridSizingFallback - NEW
- **Trigger**: Grid space < 2×3 cells
- **Data**: `{ availableColumns: number, availableRows: number }`
- **Recovery**: Use available space (per FR-012)
- **User Impact**: Card may be smaller than preferred

## Migration Impact

### Breaking Changes
1. **HEIC Support Removed**: Files with .heic extension will be skipped
2. **Dependency Removed**: heic2any no longer in package.json
3. **Format Enum Updated**: TypeScript code using 'heic' value will fail compilation

### Data Migration
- **User Photos**: No migration needed (HEIC files silently ignored)
- **Configuration**: No changes to config schema
- **Storage**: No database/storage changes

### Version Compatibility
- **Minimum HA Version**: 2025.8.3 (per constitution)
- **Card Version**: Requires major version bump (breaking change)
- **Browser Support**: No change (JPEG/PNG/WebP already supported)