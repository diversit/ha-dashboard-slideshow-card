# Quickstart: Photo Slideshow Dashboard Card

## Prerequisites
- Home Assistant instance running (2023.1 or later)
- Network storage configured with photos
- Modern browser (Chrome 90+, Firefox 88+, Safari 14+)

## Installation

### 1. Install Card
```bash
# Copy card file to Home Assistant
cp dist/slideshow-card.js /config/www/slideshow-card.js

# Or via HACS (once published)
# HACS > Frontend > + > Search "Slideshow Card"
```

### 2. Add Resource to Home Assistant
**Dashboard** → **Edit Dashboard** → **⋮** → **Manage resources**

```yaml
url: /local/slideshow-card.js
type: JavaScript module
```

---

## Basic Configuration

### 1. Add Card to Dashboard
**Edit Dashboard** → **Add Card** → **Manual**

```yaml
type: custom:slideshow-card
media_folder: /media/photos
transition: fade
transition_duration: 500
display_duration: 5000
show_border: false
auto_start: true
```

### 2. Verify Card Loads
**Expected Result**:
- Card appears in dashboard
- Photos load from network storage
- Slideshow starts automatically (if auto_start: true)

---

## Integration Test Scenarios

### Scenario 1: Card Lifecycle
**Test**: Card initialization and configuration

**Steps**:
1. Add card to dashboard with basic config
2. Verify card element registered: `document.querySelector('slideshow-card')`
3. Verify `setConfig()` called with config
4. Verify photos loaded from media_folder
5. Remove card from dashboard
6. Verify `disconnectedCallback()` called
7. Verify timers cleared (no memory leaks)

**Expected**:
- ✅ Card renders without errors
- ✅ Configuration applied correctly
- ✅ Cleanup happens on removal

**Validation**:
```javascript
// In browser console
const card = document.querySelector('slideshow-card');
console.assert(card !== null, 'Card element exists');
console.assert(card._config.media_folder === '/media/photos', 'Config applied');
```

---

### Scenario 2: Media Loading
**Test**: Load photos from network storage

**Steps**:
1. Configure card with `media_folder: /media/test-photos`
2. Verify HA WebSocket call to `media_source/browse_media`
3. Verify images filtered by media_class === 'image'
4. Verify first image preloaded
5. Check photo URLs resolved via `/api/media_source/resolve`

**Expected**:
- ✅ Media source API called with correct folder
- ✅ Only images returned (no videos/documents)
- ✅ URLs authenticated with HA token
- ✅ First image loads immediately

**Validation**:
```javascript
const card = document.querySelector('slideshow-card');
console.assert(card._photos.length > 0, 'Photos loaded');
console.assert(card._photos[0].loaded === true, 'First photo preloaded');
```

---

### Scenario 3: Transition Effects
**Test**: All 10 transitions render at 60fps

**Steps**:
For each transition type:
1. Set config: `transition: 'fade'` (or other type)
2. Wait for first transition
3. Measure frame rate during transition
4. Verify CSS class applied: `.transition-fade`
5. Verify GPU acceleration active (check DevTools Performance)

**Transitions to Test**:
- fade
- slide-left
- slide-right
- slide-up
- slide-down
- zoom
- flip
- dissolve
- wipe
- crossfade

**Expected**:
- ✅ Each transition renders smoothly
- ✅ Frame rate ≥ 60fps (no jank)
- ✅ Transition duration matches config
- ✅ GPU acceleration used (transform/opacity)

**Validation**:
```javascript
// Monitor frame rate
const card = document.querySelector('slideshow-card');
let frameCount = 0;
const measureFPS = () => {
  frameCount++;
  requestAnimationFrame(measureFPS);
};
measureFPS();

setTimeout(() => {
  const fps = frameCount / (card._config.transition_duration / 1000);
  console.assert(fps >= 60, `FPS: ${fps}`);
}, card._config.transition_duration + 100);
```

---

### Scenario 4: Auto-Start Behavior
**Test**: Slideshow auto-start configuration

**Test 4a - Auto-Start Enabled**:
1. Configure: `auto_start: true`
2. Add card to dashboard
3. Verify slideshow starts immediately
4. Verify first transition occurs after display_duration

**Expected**:
- ✅ Slideshow starts on load
- ✅ No user interaction needed

**Test 4b - Manual Start**:
1. Configure: `auto_start: false`
2. Add card to dashboard
3. Verify slideshow does NOT start
4. Click play button
5. Verify slideshow starts

**Expected**:
- ✅ Slideshow waits for user action
- ✅ Play button visible and functional

---

### Scenario 5: Aspect Ratio Handling
**Test**: Letterbox with blurred background

**Steps**:
1. Prepare photos with different aspect ratios:
   - Portrait (3:4)
   - Landscape (16:9)
   - Square (1:1)
2. Configure card and start slideshow
3. For each photo, verify:
   - Background layer shows blurred image
   - Foreground shows letterboxed image
   - Original aspect ratio maintained
   - No stretching/distortion

**Expected**:
- ✅ All aspect ratios display correctly
- ✅ Blurred background matches photo colors
- ✅ No cropping of main image

**Validation**:
```javascript
const container = card.shadowRoot.querySelector('.letterbox-container');
const bg = container.querySelector('.letterbox-background');
const fg = container.querySelector('.letterbox-photo');

console.assert(bg.style.filter.includes('blur'), 'Background blurred');
console.assert(fg.style.objectFit === 'contain', 'Photo letterboxed');
```

---

### Scenario 6: Theme Compatibility
**Test**: Light and dark theme support

**Steps**:
1. Set HA theme to light mode
2. Verify card uses light theme colors
3. Check border color (if enabled)
4. Switch to dark mode
5. Verify card updates to dark theme
6. Verify transitions still work

**Expected**:
- ✅ Card adapts to theme changes
- ✅ Colors update automatically
- ✅ No visual glitches during theme switch

---

### Scenario 7: Image Format Support
**Test**: JPEG, PNG, WebP, HEIC formats

**Steps**:
1. Prepare folder with photos in each format:
   - `photo1.jpg`
   - `photo2.png`
   - `photo3.webp`
   - `photo4.heic`
2. Configure card with folder
3. Verify each format loads and displays
4. For HEIC: verify conversion to JPEG
5. Check console for conversion logs

**Expected**:
- ✅ JPEG, PNG, WebP load natively
- ✅ HEIC converts to JPEG before display
- ✅ All formats display correctly

**Validation**:
```javascript
const heicPhoto = card._photos.find(p => p.format === 'heic');
console.assert(heicPhoto.url.includes('blob:'), 'HEIC converted to blob');
```

---

### Scenario 8: Error Handling
**Test**: Graceful error recovery

**Test 8a - Invalid Folder**:
1. Configure: `media_folder: /media/nonexistent`
2. Verify error message displayed in card
3. Verify no console errors thrown

**Expected**:
- ✅ User-friendly error message shown
- ✅ App doesn't crash

**Test 8b - Image Load Failure**:
1. Start slideshow with valid photos
2. Simulate network error for one image
3. Verify slideshow skips failed image
4. Verify slideshow continues with next image

**Expected**:
- ✅ Failed image skipped automatically
- ✅ Slideshow continues uninterrupted

---

### Scenario 9: Configuration Validation
**Test**: Invalid config handling

**Test Cases**:
1. Missing required field: `media_folder`
2. Invalid transition: `transition: 'invalid'`
3. Out-of-range duration: `transition_duration: 50000`

**Expected**:
- ✅ `setConfig()` throws Error with message
- ✅ Error displayed in card UI
- ✅ Helpful error messages for users

**Validation**:
```javascript
const card = document.querySelector('slideshow-card');
try {
  card.setConfig({ type: 'custom:slideshow-card' }); // Missing media_folder
  console.error('Should have thrown error');
} catch (err) {
  console.assert(err.message.includes('media_folder'), 'Descriptive error');
}
```

---

### Scenario 10: Performance
**Test**: Bundle size and load time

**Steps**:
1. Build production bundle
2. Verify bundle size < 100KB (compressed)
3. Measure card load time in browser
4. Check memory usage during slideshow
5. Run for 10 minutes, verify no memory leaks

**Expected**:
- ✅ Bundle size ≤ 100KB
- ✅ Load time < 500ms
- ✅ Memory stable (no leaks)
- ✅ CPU usage low during transitions

**Validation**:
```bash
# Bundle size check
ls -lh dist/slideshow-card.js
gzip -c dist/slideshow-card.js | wc -c

# Should output < 100000 bytes
```

---

## Manual Testing Checklist

### Visual Verification
- [ ] All transitions look smooth (no stuttering)
- [ ] Letterbox background blur is visible
- [ ] Photos maintain aspect ratio
- [ ] Borders display correctly when enabled
- [ ] Light/dark themes apply correctly

### Functional Verification
- [ ] Auto-start works when enabled
- [ ] Manual start works when disabled
- [ ] Play/pause buttons functional (if implemented)
- [ ] Configuration updates apply immediately
- [ ] Card cleanup on removal (no timers left)

### Browser Compatibility
- [ ] Chrome 90+ - All features work
- [ ] Firefox 88+ - All features work
- [ ] Safari 14+ - All features work
- [ ] Check HEIC support per browser

---

## Troubleshooting

### Photos Not Loading
**Check**:
1. Network storage path is correct
2. HA has permission to access folder
3. Folder contains supported image formats
4. Browser console for errors

### Transitions Stuttering
**Check**:
1. GPU acceleration enabled in browser
2. Image file sizes not too large (>5MB)
3. No other CPU-intensive tasks running
4. Try simpler transition (fade)

### HEIC Not Displaying
**Check**:
1. `heic2any` library loaded
2. Browser console for conversion errors
3. HEIC file not corrupted
4. Try converting manually to test

---

## Success Criteria

### All Tests Pass When:
- ✅ Card installs without errors
- ✅ All 10 transitions work at 60fps
- ✅ All 4 image formats display correctly
- ✅ Theme compatibility confirmed
- ✅ Error handling graceful
- ✅ Performance targets met (<100KB, 60fps)
- ✅ Configuration validation works
- ✅ Auto-start and manual start both functional
- ✅ Aspect ratio handling correct
- ✅ Cleanup on removal verified