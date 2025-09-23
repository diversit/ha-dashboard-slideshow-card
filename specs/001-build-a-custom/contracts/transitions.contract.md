# Contract: Transitions

## Overview
Defines CSS-based transition effects and their implementation contracts.

## Transition Execution

### Apply Transition
**Operation**: Execute transition from current to next photo

**Input**:
```typescript
{
  currentPhotoUrl: string,
  nextPhotoUrl: string,
  transitionType: TransitionType,
  duration: number // milliseconds
}
```

**Output**:
```typescript
Promise<void> // Resolves when transition complete
```

**Contract**:
- MUST apply CSS class corresponding to transition type
- MUST set CSS custom property `--transition-duration` to duration value
- MUST wait for transition completion before resolving
- MUST remove transition class after completion
- MUST maintain 60fps during transition (GPU-accelerated)

**Example**:
```typescript
async applyTransition(
  currentUrl: string,
  nextUrl: string,
  type: TransitionType,
  duration: number
): Promise<void> {
  const container = this.shadowRoot.querySelector('.slideshow-container');

  container.style.setProperty('--transition-duration', `${duration}ms`);
  container.classList.add(`transition-${type}`);

  await new Promise(resolve => setTimeout(resolve, duration));

  container.classList.remove(`transition-${type}`);
}
```

---

## CSS Transition Definitions

### 1. Fade
**CSS Class**: `.transition-fade`

**Animation**:
```css
@keyframes fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

**Contract**:
- MUST animate opacity from 0 to 1
- MUST use `var(--transition-duration)`
- MUST apply `will-change: opacity` before animation

---

### 2. Slide Left
**CSS Class**: `.transition-slide-left`

**Animation**:
```css
@keyframes slide-left {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}
```

**Contract**:
- MUST slide from right to left
- MUST use transform (GPU-accelerated)
- MUST apply `will-change: transform`

---

### 3. Slide Right
**CSS Class**: `.transition-slide-right`

**Animation**:
```css
@keyframes slide-right {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}
```

**Contract**:
- MUST slide from left to right
- Same performance requirements as slide-left

---

### 4. Slide Up
**CSS Class**: `.transition-slide-up`

**Animation**:
```css
@keyframes slide-up {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
```

**Contract**:
- MUST slide from bottom to top
- MUST use translateY for vertical movement

---

### 5. Slide Down
**CSS Class**: `.transition-slide-down`

**Animation**:
```css
@keyframes slide-down {
  from { transform: translateY(-100%); }
  to { transform: translateY(0); }
}
```

**Contract**:
- MUST slide from top to bottom

---

### 6. Zoom
**CSS Class**: `.transition-zoom`

**Animation**:
```css
@keyframes zoom {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
```

**Contract**:
- MUST scale from 0 to 1
- MUST combine with opacity for smooth effect
- MUST use transform-origin: center

---

### 7. Flip
**CSS Class**: `.transition-flip`

**Animation**:
```css
@keyframes flip {
  from {
    transform: rotateY(90deg);
    opacity: 0;
  }
  to {
    transform: rotateY(0deg);
    opacity: 1;
  }
}
```

**Contract**:
- MUST use 3D rotation (rotateY)
- MUST set perspective on parent element
- MUST apply backface-visibility: hidden

---

### 8. Dissolve
**CSS Class**: `.transition-dissolve`

**Animation**:
```css
@keyframes dissolve {
  from {
    opacity: 0;
    filter: blur(10px);
  }
  to {
    opacity: 1;
    filter: blur(0);
  }
}
```

**Contract**:
- MUST combine opacity with blur filter
- MUST animate blur from 10px to 0
- MAY impact performance (monitor frame rate)

---

### 9. Wipe
**CSS Class**: `.transition-wipe`

**Animation**:
```css
@keyframes wipe {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}
```

**Contract**:
- MUST use clip-path for directional reveal
- MUST wipe from left to right
- MUST maintain aspect ratio during wipe

---

### 10. Crossfade
**CSS Class**: `.transition-crossfade`

**Implementation**:
```css
/* Requires dual-layer approach */
.photo-current {
  animation: fade-out var(--transition-duration) ease-in-out;
}
.photo-next {
  animation: fade-in var(--transition-duration) ease-in-out;
}

@keyframes fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

**Contract**:
- MUST render two images simultaneously
- MUST fade out current while fading in next
- MUST synchronize both animations
- MUST cleanup old image after transition

---

## Performance Requirements

### Frame Rate
**Contract**:
- MUST maintain 60fps (16.67ms per frame)
- MUST use GPU-accelerated properties only:
  - `transform`
  - `opacity`
  - `filter` (with caution)
- MUST avoid layout-triggering properties:
  - `width`, `height`
  - `margin`, `padding`
  - `top`, `left`, `right`, `bottom`

### will-change Optimization
**Contract**:
- MUST apply `will-change` before animation
- MUST remove `will-change` after animation
- MUST NOT leave `will-change` permanently set

**Example**:
```typescript
// Before transition
element.style.willChange = 'transform, opacity';

// Start transition
await applyTransition(...);

// After transition
element.style.willChange = 'auto';
```

---

## Letterbox Blurred Background

### Apply Letterbox Effect
**Operation**: Display photo with blurred background for different aspect ratios

**Input**:
```typescript
{
  photoUrl: string,
  aspectRatio: number,
  containerAspectRatio: number
}
```

**Output**:
```typescript
void // Applies CSS styling
```

**Contract**:
- MUST render background layer with stretched/cropped photo
- MUST apply `backdrop-filter: blur(20px)` to background
- MUST render foreground layer with letterboxed photo
- MUST maintain original photo aspect ratio in foreground
- MUST use same photo for both layers

**CSS Structure**:
```css
.letterbox-container {
  position: relative;
  overflow: hidden;
}

.letterbox-background {
  position: absolute;
  width: 100%;
  height: 100%;
  background-image: var(--photo-url);
  background-size: cover;
  background-position: center;
  filter: blur(20px);
  transform: scale(1.1); /* Avoid blur edge artifacts */
}

.letterbox-photo {
  position: relative;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
```

**Contract Details**:
- Background MUST use same image as foreground
- Blur MUST be 20px
- Background MUST be scaled 110% to hide blur edges
- Foreground MUST use `object-fit: contain`

---

## Error Handling

### TransitionError
**Thrown When**: Transition fails or stutters

**Contract**:
- MUST fall back to 'fade' transition
- MUST log performance warning if <60fps detected
- SHOULD emit 'transition-degraded' event

**Fallback Logic**:
```typescript
try {
  await applyTransition(current, next, type, duration);
} catch (err) {
  console.warn(`Transition ${type} failed, falling back to fade`);
  await applyTransition(current, next, 'fade', duration);
}
```