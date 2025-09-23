# Data Model: Photo Slideshow Dashboard Card

## Core Entities

### 1. SlideshowCard (Component)
**Purpose**: Main custom element that renders the slideshow card

**Properties**:
- `hass: HomeAssistant` - HA instance (injected)
- `config: SlideshowConfig` - Card configuration
- `currentIndex: number` - Current photo index in sequence
- `photos: PhotoItem[]` - Loaded photo list
- `isPlaying: boolean` - Slideshow play state
- `isLoading: boolean` - Loading state
- `error: string | null` - Error message if any

**State Transitions**:
```
Initial → Loading → Ready → Playing → Paused → Playing
                  ↓
                Error → Ready (on retry)
```

**Lifecycle**:
1. `connectedCallback()` - Component mounted
2. `setConfig(config)` - Configuration received
3. Load photos from media folder
4. Initialize slideshow (auto-start if configured)
5. `disconnectedCallback()` - Cleanup timers

### 2. SlideshowConfig (Configuration)
**Purpose**: User-provided card configuration stored in HA config

**Fields**:
- `type: 'custom:slideshow-card'` (required, const)
- `media_folder: string` (required) - Network storage path
- `transition: TransitionType` (required) - Selected transition effect
- `transition_duration: number` (optional, default: 500) - Transition time in ms
- `display_duration: number` (optional, default: 5000) - Photo display time in ms
- `show_border: boolean` (optional, default: false) - Border visibility
- `auto_start: boolean` (optional, default: true) - Auto-play on load

**Validation Rules**:
- `media_folder`: Non-empty string, valid media source path
- `transition`: One of 10 valid TransitionType values
- `transition_duration`: 100-3000ms range
- `display_duration`: 1000-60000ms range
- `show_border`: Boolean
- `auto_start`: Boolean

### 3. PhotoItem (Model)
**Purpose**: Represents a single photo in the slideshow

**Fields**:
- `id: string` - Unique identifier (file path hash)
- `url: string` - Authenticated media URL
- `filename: string` - Original filename
- `format: ImageFormat` - JPEG | PNG | WebP | HEIC
- `loaded: boolean` - Preload status
- `aspectRatio: number` - Width/height ratio

**Relationships**:
- `SlideshowCard` has many `PhotoItem` (array)
- Each `PhotoItem` belongs to one `SlideshowCard` instance

### 4. TransitionType (Enum)
**Purpose**: Defines available transition effects

**Values**:
- `'fade'` - Opacity fade
- `'slide-left'` - Slide from right to left
- `'slide-right'` - Slide from left to right
- `'slide-up'` - Slide from bottom to top
- `'slide-down'` - Slide from top to bottom
- `'zoom'` - Zoom in/out effect
- `'flip'` - 3D flip effect
- `'dissolve'` - Opacity with blur
- `'wipe'` - Directional wipe
- `'crossfade'` - Dual-layer fade

**Type Definition**:
```typescript
type TransitionType =
  | 'fade'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'slide-down'
  | 'zoom'
  | 'flip'
  | 'dissolve'
  | 'wipe'
  | 'crossfade';
```

### 5. ImageFormat (Enum)
**Purpose**: Supported image formats

**Values**:
- `'jpeg'` - JPEG/JPG format
- `'png'` - PNG format
- `'webp'` - WebP format
- `'heic'` - HEIC format (requires conversion)

**Detection Logic**:
- Check file extension
- Fallback to MIME type from fetch response
- Validate browser support before rendering

### 6. SlideshowState (Model)
**Purpose**: Internal state management for slideshow behavior

**Fields**:
- `currentPhotoId: string | null` - Active photo
- `nextPhotoId: string | null` - Preloaded next photo
- `transitionActive: boolean` - Transition in progress
- `timerId: number | null` - Display timer reference
- `direction: 'forward' | 'backward'` - Sequence direction

**State Machine**:
```
Idle → Transitioning → Displaying → Transitioning → ...
  ↑_______________________________________________|
```

## Relationships Diagram

```
SlideshowCard (1)
  ├── has → SlideshowConfig (1)
  ├── has → SlideshowState (1)
  └── has → PhotoItem[] (many)

SlideshowConfig
  ├── contains → TransitionType (1)
  └── references → media_folder (string)

PhotoItem
  └── has → ImageFormat (1)
```

## Data Flow

### 1. Configuration Phase
```
User edits HA config
  → HA calls setConfig(config)
  → Validate config schema
  → Store in component state
  → Trigger photo loading
```

### 2. Photo Loading Phase
```
Read media_folder from config
  → Call HA media source API
  → Fetch image list
  → Create PhotoItem[] array
  → Preload first image
  → Initialize slideshow state
```

### 3. Slideshow Cycle
```
Display current photo
  → Start display timer (display_duration)
  → Preload next photo
  → Timer expires
  → Apply transition (transition_duration)
  → Increment index (circular)
  → Repeat
```

### 4. Transition Execution
```
Set transitionActive = true
  → Add transition CSS class
  → Apply keyframe animation
  → Wait transition_duration
  → Update currentIndex
  → Remove transition class
  → Set transitionActive = false
```

## Persistence

### HA Configuration Storage
**Location**: `.storage/lovelace.dashboard_name`

**Format**:
```yaml
cards:
  - type: custom:slideshow-card
    media_folder: /media/photos
    transition: fade
    transition_duration: 500
    display_duration: 5000
    show_border: false
    auto_start: true
```

**No Browser Storage**: All config in HA persistent storage per constitutional requirement

## Validation Rules Summary

| Field | Required | Type | Constraints |
|-------|----------|------|-------------|
| type | Yes | string | Must be 'custom:slideshow-card' |
| media_folder | Yes | string | Non-empty, valid media path |
| transition | Yes | TransitionType | One of 10 enum values |
| transition_duration | No | number | 100-3000ms |
| display_duration | No | number | 1000-60000ms |
| show_border | No | boolean | true/false |
| auto_start | No | boolean | true/false |

## Error States

### LoadingError
- **Trigger**: Media folder inaccessible
- **Data**: `{ error: string, folder: string }`
- **Recovery**: Show error message, provide retry button

### TransitionError
- **Trigger**: CSS animation fails
- **Data**: `{ error: string, transition: TransitionType }`
- **Recovery**: Fall back to 'fade' transition

### ImageLoadError
- **Trigger**: Individual photo fails to load
- **Data**: `{ error: string, photoId: string }`
- **Recovery**: Skip to next photo, log warning

### ConfigError
- **Trigger**: Invalid configuration
- **Data**: `{ error: string, field: string, value: any }`
- **Recovery**: Show error in card, prevent rendering