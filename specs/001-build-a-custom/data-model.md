# Data Model: Slideshow Card

## Core Entities

### SlideshowCardConfig
**Purpose**: User configuration for the slideshow card
**Source**: Home Assistant dashboard YAML configuration

| Field | Type | Required | Default | Validation |
|-------|------|----------|---------|------------|
| type | `'custom:slideshow-card'` | ✅ | - | Must be exact string |
| media_folder | `string` | ✅ | - | Must start with `/media/` |
| transition | `TransitionType` | ❌ | `'fade'` | One of: fade, slide_up, slide_down, slide_left, slide_right, zoom, flip, dissolve, wipe, cross-fade |
| transition_duration | `number` | ❌ | `500` | 100-5000 ms |
| display_duration | `number` | ❌ | `5000` | 1000-60000 ms |
| ordering | `OrderingMode` | ❌ | `'alphabetical'` | One of: alphabetical, random, date_newest, date_oldest |
| border | `BorderConfig \| null` | ❌ | `null` | See BorderConfig |
| auto_refresh_interval | `number` | ❌ | `30` | 0 (disabled) or 10-300 seconds |

**State Transitions**:
- `initial` → User adds card to dashboard → `configured`
- `configured` → Media folder loaded → `ready`
- `ready` → Photos displayed → `playing`
- `playing` → User pauses → `paused`
- `paused` → User resumes → `playing`

### BorderConfig
**Purpose**: Border styling configuration
**Source**: Nested in SlideshowCardConfig

| Field | Type | Required | Default | Validation |
|-------|------|----------|---------|------------|
| enabled | `boolean` | ✅ | - | - |
| color | `string` | ❌ | `'#ffffff'` | Valid CSS color |
| thickness | `number` | ❌ | `2` | 1-20 pixels |
| style | `BorderStyle` | ❌ | `'solid'` | One of: solid, dashed, dotted |

### Photo
**Purpose**: Represents a single photo in the slideshow
**Source**: Fetched from Home Assistant media API

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| url | `string` | ✅ | Full URL to photo via HA media source |
| name | `string` | ✅ | Filename for sorting/display |
| modified | `number` | ✅ | Unix timestamp for date sorting |
| format | `PhotoFormat` | ✅ | One of: jpeg, png, webp |
| loaded | `boolean` | ✅ | Load status for UI state |

**Relationships**:
- Photo belongs to MediaFolder (via media_folder config)
- Multiple Photos displayed in sequence per SlideshowCardConfig

### SlideshowState
**Purpose**: Runtime state of the slideshow
**Source**: Internal component state (not persisted)

| Field | Type | Description |
|-------|------|-------------|
| photos | `Photo[]` | Current photo list (ordered) |
| currentIndex | `number` | Index of currently displayed photo |
| isPlaying | `boolean` | Playback state |
| isLoading | `boolean` | Initial load state |
| error | `string \| null` | Error message if any |
| progress | `number` | Current position (0-1) for progress indicator |

**State Validation**:
- `currentIndex` must be >= 0 and < photos.length
- `progress` must be 0.0 to 1.0
- `photos` array must not be empty when `isPlaying` is true

## Type Definitions

### TransitionType
```typescript
type TransitionType =
  | 'fade'
  | 'slide_up'
  | 'slide_down'
  | 'slide_left'
  | 'slide_right'
  | 'zoom'
  | 'flip'
  | 'dissolve'
  | 'wipe'
  | 'cross-fade';
```

### OrderingMode
```typescript
type OrderingMode =
  | 'alphabetical'
  | 'random'
  | 'date_newest'
  | 'date_oldest';
```

### BorderStyle
```typescript
type BorderStyle =
  | 'solid'
  | 'dashed'
  | 'dotted';
```

### PhotoFormat
```typescript
type PhotoFormat =
  | 'jpeg'
  | 'png'
  | 'webp';
```

## Validation Rules

### Configuration Validation
1. `media_folder` must be accessible via HA media API
2. `transition_duration` + `display_duration` must be reasonable (min 1.1s total)
3. Border color must parse as valid CSS color
4. Auto-refresh interval must allow reasonable polling (≥10s if enabled)

### Runtime Validation
1. Photo URLs must be valid HA media source URLs
2. Photo formats must be supported (JPEG, PNG, WEBP)
3. At least 1 photo required to start slideshow
4. currentIndex must remain in valid range during navigation

### Error States
- **Invalid Path**: `media_folder` not found → Display error message
- **No Photos**: Empty directory → Display "No photos found"
- **Load Failure**: Photo fails to load → Skip and log warning
- **Invalid Format**: Unsupported format → Skip and log warning

## Data Flow

```
User Config (YAML)
  ↓
SlideshowCardConfig (validated)
  ↓
Fetch from /api/media_source/browse
  ↓
Photo[] (with metadata)
  ↓
Apply ordering (alphabetical/random/date)
  ↓
SlideshowState (runtime)
  ↓
Render with transitions
```

## Persistence

- **Persisted**: SlideshowCardConfig in HA dashboard configuration
- **Not Persisted**: SlideshowState (reset on card reload)
- **Cached**: Photo list (refresh on interval or manual trigger)

## Relationships Diagram

```
SlideshowCardConfig (1) ──has──> BorderConfig (0..1)
SlideshowCardConfig (1) ──references──> MediaFolder (1)
MediaFolder (1) ──contains──> Photo (0..*)
SlideshowState (1) ──manages──> Photo[] (ordered list)
```