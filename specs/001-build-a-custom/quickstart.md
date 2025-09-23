# Quickstart: Slideshow Card

## Development Setup

### Prerequisites
- Node.js 18+ and npm
- Home Assistant instance (2025.8.3+)
- Test media folder with photos

### Installation

```bash
# Clone repository
git clone <repo-url>
cd ha-dashboard-slideshow-card

# Install dependencies
npm install

# Run tests (should fail initially - TDD)
npm test

# Build card
npm run build

# Watch mode for development
npm run dev
```

### Project Structure
```
ha-dashboard-slideshow-card/
├── src/
│   ├── slideshow-card.ts          # Main card component
│   ├── types.ts                   # TypeScript interfaces
│   ├── utils/
│   │   ├── transitions.ts         # Transition utilities
│   │   ├── ordering.ts            # Photo sorting utilities
│   │   └── media-api.ts           # HA media API client
│   └── editor/
│       └── card-editor.ts         # Config editor UI
├── tests/
│   ├── unit/
│   │   ├── transitions.test.ts
│   │   ├── ordering.test.ts
│   │   └── media-api.test.ts
│   ├── integration/
│   │   └── card-lifecycle.test.ts
│   └── visual/
│       └── transitions.visual.test.ts
├── specs/001-build-a-custom/
│   ├── spec.md
│   ├── plan.md
│   ├── research.md
│   ├── data-model.md
│   ├── quickstart.md              # This file
│   └── contracts/
└── package.json
```

## User Story Validation

### Story 1: Display Slideshow from Media Folder

**Given**: Card is added to Home Assistant dashboard (Sections view)
**When**: User configures media folder path `/media/vacation-photos`
**Then**: Slideshow displays photos from that folder automatically

**Validation Steps**:
1. Open Home Assistant dashboard in edit mode
2. Add custom card, select "Slideshow Card"
3. Configure: `media_folder: /media/vacation-photos`
4. Save card
5. **Verify**: Photos from vacation-photos display in slideshow
6. **Verify**: Auto-play starts immediately

**Expected Behavior**:
- Card renders with first photo
- Slideshow begins automatically
- Photos cycle every 5 seconds (default)
- Transition effect is fade (default)

---

### Story 2: Transition Effects

**Given**: Slideshow is running
**When**: Configured transition duration elapses
**Then**: Next photo appears using selected transition effect

**Validation Steps**:
1. Configure card with `transition: slide_left`
2. Set `transition_duration: 800` (ms)
3. Set `display_duration: 3000` (ms)
4. **Verify**: Photos slide left every 3 seconds
5. **Verify**: Slide animation takes 800ms
6. Test each transition type:
   - fade
   - slide_up, slide_down, slide_left, slide_right
   - zoom
   - flip
   - dissolve
   - wipe

**Expected Behavior**:
- Smooth 60fps transitions
- No visual glitches
- Timing is accurate

---

### Story 3: Playback Controls

**Given**: Slideshow is displaying
**When**: User clicks Previous button
**Then**: Slideshow shows previous photo with configured transition

**Validation Steps**:
1. Start slideshow with multiple photos
2. Wait for 2nd photo to display
3. Click "Previous" button
4. **Verify**: Returns to 1st photo
5. **Verify**: Transition effect applied
6. Click "Next" button
7. **Verify**: Advances to next photo
8. Click "Pause" button
9. **Verify**: Slideshow stops, current photo remains
10. Click "Play" button
11. **Verify**: Slideshow resumes

**Expected Behavior**:
- Controls are visible and clickable
- Navigation works in both directions
- Pause/play state persists until changed
- Progress indicator updates correctly

---

### Story 4: Border Styling

**Given**: Slideshow is displaying photos
**When**: User enables border settings
**Then**: Each photo displays with configured border style

**Validation Steps**:
1. Configure border:
   ```yaml
   border:
     enabled: true
     color: '#ff0000'
     thickness: 5
     style: dashed
   ```
2. **Verify**: Red dashed border appears (5px thick)
3. Disable border: `enabled: false`
4. **Verify**: Border removed
5. Test all border styles: solid, dashed, dotted

**Expected Behavior**:
- Border respects all properties
- Border works with all themes
- No layout shift when toggling border

---

### Story 5: Photo Ordering

**Given**: Card configured with ordering mode
**When**: Slideshow loads photos
**Then**: Photos display in selected order

**Validation Steps**:
1. Create test folder with photos:
   - `a_photo.jpg` (modified: 2025-09-20)
   - `z_photo.jpg` (modified: 2025-09-21)
   - `m_photo.jpg` (modified: 2025-09-22)

2. Test `ordering: alphabetical`
   - **Verify**: Order is a_photo → m_photo → z_photo

3. Test `ordering: date_newest`
   - **Verify**: Order is m_photo → z_photo → a_photo

4. Test `ordering: date_oldest`
   - **Verify**: Order is a_photo → z_photo → m_photo

5. Test `ordering: random`
   - **Verify**: Order changes on each reload
   - **Verify**: All photos still appear

**Expected Behavior**:
- Ordering is applied before slideshow starts
- Order persists during playback
- Random mode re-shuffles on manual refresh

---

### Story 6: Aspect Ratio Handling

**Given**: Photos with different aspect ratios
**When**: Photo is displayed
**Then**: Maintain aspect ratio with blurred padding

**Validation Steps**:
1. Add photos with different ratios:
   - Portrait (3:4)
   - Landscape (16:9)
   - Square (1:1)

2. **Verify**: Each photo maintains original aspect
3. **Verify**: Letterboxing has blurred background
4. **Verify**: Blurred background matches photo colors
5. **Verify**: No distortion occurs

**Expected Behavior**:
- Photos never stretched or cropped
- Blurred padding fills empty space
- Background blur uses same photo scaled+blurred

---

### Story 7: Auto-Refresh New Photos

**Given**: Slideshow is running
**When**: New photos added to media folder
**Then**: New photos automatically appear in slideshow

**Validation Steps**:
1. Start slideshow with 3 photos
2. Add 2 new photos to media folder
3. Wait for auto-refresh interval (default 30s)
4. **Verify**: Photo count increases to 5
5. **Verify**: New photos appear in slideshow
6. Set `auto_refresh_interval: 0` (disabled)
7. Add another photo
8. **Verify**: Photo does not appear automatically
9. Click refresh button
10. **Verify**: New photo now appears

**Expected Behavior**:
- Auto-refresh polls at configured interval
- New photos seamlessly integrated
- Manual refresh works immediately
- Disabled refresh prevents automatic updates

---

### Story 8: Theme Support

**Given**: Home Assistant theme is changed
**When**: Dashboard renders card
**Then**: Card adapts to light/dark theme

**Validation Steps**:
1. Set HA to light theme
2. **Verify**: Controls use light theme colors
3. **Verify**: Text is readable
4. Set HA to dark theme
5. **Verify**: Controls use dark theme colors
6. **Verify**: Text is readable
7. Test with border enabled
8. **Verify**: Border respects theme if no color set

**Expected Behavior**:
- CSS uses HA CSS variables for theming
- No hardcoded colors (except user config)
- Smooth theme transitions

---

## Edge Case Validation

### Invalid Media Path
**Test**: Configure `media_folder: /media/nonexistent`
**Expected**: Error message "Media folder not found" displayed in card

### Empty Folder
**Test**: Configure path to empty folder
**Expected**: "No photos found" message displayed

### Unsupported Format
**Test**: Folder contains GIF file
**Expected**: GIF skipped, warning logged, slideshow continues with supported formats

### Single Photo
**Test**: Folder contains only 1 photo
**Expected**: Photo displays, controls visible, no transitions, auto-play effectively paused

### Large Photo
**Test**: Load 10MB photo
**Expected**: Loading indicator shows while loading, then photo displays

## Performance Validation

### Transition Smoothness
```bash
# Record performance during transitions
npm run test:visual -- --record-performance
```
**Expected**: All transitions maintain 60fps

### Bundle Size
```bash
# Check build output size
npm run build -- --analyze
```
**Expected**: Total bundle <100KB

### Memory Usage
**Test**: Run slideshow for 1000 photo cycles
**Expected**: No memory leaks, stable memory usage

## Installation in Home Assistant

### HACS Installation (Post-Release)
1. Open HACS in Home Assistant
2. Go to "Frontend"
3. Search for "Slideshow Card"
4. Click Install
5. Refresh browser

### Manual Installation
1. Copy `dist/slideshow-card.js` to `/config/www/`
2. Add resource in HA:
   ```yaml
   resources:
     - url: /local/slideshow-card.js
       type: module
   ```
3. Refresh browser

### Add to Dashboard
1. Edit dashboard
2. Add card
3. Select "Custom: Slideshow Card"
4. Configure options

## Configuration Examples

### Minimal Config
```yaml
type: custom:slideshow-card
media_folder: /media/photos
```

### Full Config
```yaml
type: custom:slideshow-card
media_folder: /media/vacation-photos
transition: slide_left
transition_duration: 800
display_duration: 6000
ordering: random
border:
  enabled: true
  color: '#ffffff'
  thickness: 3
  style: solid
auto_refresh_interval: 60
```

### Sections View Config
```yaml
type: custom:slideshow-card
media_folder: /media/family
# Card will use getGridOptions() for layout
# Recommended: 4 columns × 3 rows minimum
```

## Troubleshooting

### Card Not Loading
- Check browser console for errors
- Verify resource URL is correct
- Clear browser cache
- Check HA version ≥ 2025.8.3

### Photos Not Displaying
- Verify media folder path starts with `/media/`
- Check folder permissions in HA
- Confirm photos are JPEG/PNG/WEBP
- Check browser network tab for API errors

### Transitions Laggy
- Check bundle size <100KB
- Profile with Chrome DevTools
- Reduce transition_duration if needed
- Check for other CPU-intensive cards

### Auto-Refresh Not Working
- Verify `auto_refresh_interval` > 0
- Check network connectivity
- Look for API rate limiting
- Try manual refresh button

## Success Criteria

All validation steps must pass:
- ✅ All user stories validated
- ✅ All edge cases handled correctly
- ✅ All transitions run at 60fps
- ✅ Bundle size <100KB
- ✅ Works in HA 2025.8.3+
- ✅ Supports light/dark themes
- ✅ No console errors
- ✅ No memory leaks