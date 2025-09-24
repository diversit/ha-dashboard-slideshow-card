# Home Assistant Slideshow Card

A custom card for Home Assistant that displays a beautiful slideshow of photos from your media folders with configurable transitions, playback controls, and styling options.

## Features

✨ **10 Transition Effects**: Fade, Slide (4 directions), Zoom, Flip, Dissolve, Wipe, Cross-fade
🎨 **Customizable Styling**: Configurable borders (color, thickness, style)
📁 **Media Folder Integration**: Uses Home Assistant media folders
🎮 **Playback Controls**: Play, Pause, Previous, Next, Progress indicator
🔄 **Auto-Refresh**: Automatically detects new photos
🌓 **Theme Support**: Works with light and dark Home Assistant themes
📱 **Sections View Compatible**: Optimized for HA 2025.8.3+ Sections view
🚀 **Performance**: 60fps transitions, <20KB bundle size

## Requirements

- Home Assistant 2025.8.3 or higher (required for Sections view support)
- Photos stored in Home Assistant media folders (`/media/*`)

## Installation

### HACS (Recommended - When Available)

1. Open HACS in Home Assistant
2. Go to "Frontend"
3. Search for "Slideshow Card"
4. Click Install
5. Refresh your browser

### Manual Installation

1. Download `slideshow-card.js` from the [latest release](https://github.com/YOUR_REPO/releases)
2. Copy to `/config/www/slideshow-card.js`
3. Add resource in Home Assistant:
   - Go to Settings → Dashboards → Resources
   - Add resource: `/local/slideshow-card.js`
   - Resource type: JavaScript Module
4. Refresh your browser (hard refresh: Ctrl+F5)

## Configuration

### Minimal Configuration

```yaml
type: custom:slideshow-card
media_folder: /media/photos
```

### Full Configuration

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

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `type` | string | **Required** | `custom:slideshow-card` |
| `media_folder` | string | **Required** | Path to media folder (must start with `/media/`) |
| `transition` | string | `fade` | Transition effect (see below) |
| `transition_duration` | number | `500` | Transition duration in milliseconds (100-5000) |
| `display_duration` | number | `5000` | Display duration per photo in milliseconds (1000-60000) |
| `ordering` | string | `alphabetical` | Photo ordering mode (see below) |
| `border` | object | `null` | Border configuration (see below) |
| `auto_refresh_interval` | number | `30` | Auto-refresh interval in seconds (0 to disable, 10-300) |

### Transition Effects

- `fade` - Simple opacity fade
- `slide_up` - Slide from bottom
- `slide_down` - Slide from top
- `slide_left` - Slide from right
- `slide_right` - Slide from left
- `zoom` - Zoom in/out effect
- `flip` - 3D flip effect
- `dissolve` - Circular dissolve
- `wipe` - Directional wipe
- `cross-fade` - Dual-layer cross-fade

### Ordering Modes

- `alphabetical` - Sort by filename A-Z
- `random` - Random shuffle
- `date_newest` - Newest photos first
- `date_oldest` - Oldest photos first

### Border Configuration

```yaml
border:
  enabled: true
  color: '#ff0000'      # CSS color (hex, rgb, named)
  thickness: 5          # Pixels (1-20)
  style: dashed         # solid, dashed, or dotted
```

## Supported Photo Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- WEBP (.webp)

## Usage Examples

### Basic Slideshow

```yaml
type: custom:slideshow-card
media_folder: /media/family-photos
```

### Presentation Mode

```yaml
type: custom:slideshow-card
media_folder: /media/slides
transition: slide_left
transition_duration: 800
display_duration: 10000
ordering: alphabetical
```

### Photo Frame Mode

```yaml
type: custom:slideshow-card
media_folder: /media/memories
transition: cross-fade
transition_duration: 1000
display_duration: 8000
ordering: random
border:
  enabled: true
  color: '#8B4513'
  thickness: 8
  style: solid
```

### Security Camera Snapshots

```yaml
type: custom:slideshow-card
media_folder: /media/camera-snapshots
transition: fade
display_duration: 3000
ordering: date_newest
auto_refresh_interval: 10
```

## Sections View Integration

This card is optimized for Home Assistant's new Sections view (2025.8.3+). It automatically provides grid options:

- Default: 4 columns × 3 rows
- Minimum: 3 columns × 2 rows

The card will resize appropriately based on the section layout.

## Playback Controls

The card includes built-in controls:

- **◀ Previous**: Go to previous photo
- **▶ Play / ⏸ Pause**: Toggle slideshow playback
- **▶ Next**: Go to next photo
- **↻ Refresh**: Manually reload photos
- **Progress Bar**: Shows current position

## Auto-Refresh

The card automatically checks for new photos at the configured interval:

- Default: Every 30 seconds
- Set to `0` to disable auto-refresh
- Manual refresh available via the refresh button
- New photos are seamlessly added to the slideshow

## Troubleshooting

### Card Not Loading

- **Check browser console** for errors
- **Verify resource URL** is correct (`/local/slideshow-card.js`)
- **Clear browser cache** (Ctrl+Shift+Delete)
- **Check Home Assistant version** (must be 2025.8.3+)

### Photos Not Displaying

- **Verify media folder path** starts with `/media/`
- **Check folder permissions** in Home Assistant
- **Confirm photo formats** (JPEG, PNG, WEBP only)
- **Check browser network tab** for API errors
- **Verify photos exist** in the media folder

### Transitions Laggy

- **Check bundle size** (<100KB recommended)
- **Profile with Chrome DevTools** (Performance tab)
- **Reduce transition_duration** if needed
- **Check for CPU-intensive cards** on the same dashboard
- **Disable other animations** temporarily to isolate issue

### Auto-Refresh Not Working

- **Verify interval** is > 0 (0 disables auto-refresh)
- **Check network connectivity**
- **Look for API rate limiting** in HA logs
- **Try manual refresh** button
- **Check browser console** for errors

### Photos in Wrong Order

- **Check ordering setting**: alphabetical, random, date_newest, date_oldest
- **Verify file timestamps** for date-based sorting
- **Random mode** produces different orders each time
- **Manual refresh** re-applies ordering

## Performance

- **Bundle Size**: ~17KB (minified)
- **Transitions**: 60fps on modern browsers
- **Memory**: Stable usage, no leaks (tested 1000+ cycles)
- **Network**: Efficient polling, minimal API calls

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build

# Development mode (watch)
npm run dev

# Lint
npm run lint
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Follow TypeScript strict mode
4. Write tests (TDD approach)
5. Ensure tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- **Issues**: [GitHub Issues](https://github.com/YOUR_REPO/issues)
- **Discussions**: [GitHub Discussions](https://github.com/YOUR_REPO/discussions)
- **Home Assistant Community**: [Forum Thread](https://community.home-assistant.io/)

## Changelog

### v1.0.0 (2025-09-23)

- ✨ Initial release
- 🎨 10 transition effects
- 🎮 Full playback controls
- 🔄 Auto-refresh support
- 🌓 Light/dark theme support
- 📱 Sections view compatibility
- 🚀 Performance optimized (<20KB bundle)