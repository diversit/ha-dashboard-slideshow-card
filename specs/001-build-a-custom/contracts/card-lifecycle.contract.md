# Contract: Card Lifecycle

## Overview
Defines the interface contract between Home Assistant and the custom slideshow card component.

## Custom Element Registration

### Register Custom Element
**Operation**: `customElements.define()`

**Input**:
```typescript
{
  tagName: 'slideshow-card',
  constructor: typeof SlideshowCard
}
```

**Output**:
```typescript
void
```

**Contract**:
- MUST register element as 'slideshow-card'
- MUST extend HTMLElement (via LitElement)
- MUST be callable before HA attempts to create card

---

## Configuration Interface

### setConfig(config)
**Operation**: HA calls to configure card

**Input**:
```typescript
{
  type: 'custom:slideshow-card',
  media_folder: string,
  transition?: TransitionType,
  transition_duration?: number,
  display_duration?: number,
  show_border?: boolean,
  auto_start?: boolean
}
```

**Output**:
```typescript
void | throws Error
```

**Contract**:
- MUST validate all required fields (type, media_folder)
- MUST throw Error if validation fails with descriptive message
- MUST apply default values for optional fields
- MUST trigger re-render after config update
- MUST store config in component state

**Example**:
```typescript
setConfig(config: SlideshowConfig): void {
  if (!config.media_folder) {
    throw new Error('media_folder is required');
  }
  if (config.transition && !VALID_TRANSITIONS.includes(config.transition)) {
    throw new Error(`Invalid transition: ${config.transition}`);
  }
  this._config = config;
  this._loadPhotos();
}
```

---

### getConfigElement()
**Operation**: Returns visual config editor element

**Input**: None

**Output**:
```typescript
HTMLElement // Config editor element
```

**Contract**:
- MUST return config editor element
- Editor MUST emit 'config-changed' event on changes
- MUST include all config fields in UI

---

### getStubConfig()
**Operation**: Provides default configuration

**Input**: None

**Output**:
```typescript
{
  type: 'custom:slideshow-card',
  media_folder: '/media/photos',
  transition: 'fade',
  transition_duration: 500,
  display_duration: 5000,
  show_border: false,
  auto_start: true
}
```

**Contract**:
- MUST return valid default config
- Values MUST pass setConfig() validation

---

## Lifecycle Hooks

### connectedCallback()
**Operation**: Called when element added to DOM

**Input**: None

**Output**: void

**Contract**:
- MUST call super.connectedCallback()
- MAY initialize component state
- MAY start auto-play if configured
- MUST NOT throw errors (handle gracefully)

---

### disconnectedCallback()
**Operation**: Called when element removed from DOM

**Input**: None

**Output**: void

**Contract**:
- MUST call super.disconnectedCallback()
- MUST clear all timers/intervals
- MUST cancel pending image loads
- MUST cleanup event listeners

---

### updated(changedProperties)
**Operation**: Called after properties change

**Input**:
```typescript
Map<PropertyKey, unknown> // Changed properties
```

**Output**: void

**Contract**:
- MUST check if 'hass' or 'config' changed
- MAY trigger re-fetch of photos if config changed
- MUST handle theme changes (hass.themes)

---

## Home Assistant Integration

### hass Property
**Type**:
```typescript
{
  callWS: (msg: object) => Promise<any>,
  fetchWithAuth: (url: string) => Promise<Response>,
  states: { [entity_id: string]: HassEntity },
  themes: { darkMode: boolean, theme: string },
  // ... other HA properties
}
```

**Contract**:
- MUST be set by HA before setConfig() called
- MUST use hass.callWS() for media source queries
- MUST use hass.fetchWithAuth() for image loading
- MUST respect theme from hass.themes

---

## Event Contracts

### config-changed Event
**Emitted By**: Config editor

**Payload**:
```typescript
{
  detail: {
    config: SlideshowConfig
  }
}
```

**Contract**:
- MUST bubble up to HA
- MUST include complete config object
- HA will call setConfig() with new config

---

### card-error Event
**Emitted By**: Card on error

**Payload**:
```typescript
{
  detail: {
    message: string,
    error?: Error
  }
}
```

**Contract**:
- SHOULD emit on critical errors
- MUST include user-friendly message
- MAY include technical error for logging