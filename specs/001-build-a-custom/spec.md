# Feature Specification: Photo Slideshow Dashboard Card

**Feature Branch**: `001-build-a-custom`
**Created**: 2025-09-23
**Status**: Draft
**Input**: User description: "Build a custom card for a Home Assistant dashboard to display a slideshow of photos. The photos are stored on a configurable network storage path. The slideshow must be configurable with different transistions, transistion duration, duration between transistion,with and without border, etc."

## Clarifications

### Session 2025-09-23
- Q: Which CSS transition effects should the card support? (User requested top 10 most common, CSS-implementable transitions) → A: Fade, Slide (4 directions), Zoom, Flip, Dissolve, Wipe (10 total)
- Q: How should photo aspect ratios be handled when photos have different dimensions? → A: Letterbox - maintain aspect ratio, add padding bars if needed, with blurred padding bars matching the photo
- Q: Where should card configuration settings be persisted? → A: Home Assistant configuration (stored in HA config files, survives browser changes)
- Q: Should the slideshow start automatically when the dashboard loads? → A: Configurable - user chooses auto-start or manual in settings
- Q: Which image formats should the card support beyond JPEG, PNG, GIF? → A: JPEG, PNG, WebP and HEIC

## User Scenarios & Testing *(mandatory)*

### Primary User Story
A Home Assistant user wants to display a rotating slideshow of personal photos on their dashboard. They configure the card to point to their network storage where photos are stored, customize how images transition between each other, and control the timing and visual styling of the slideshow display.

### Acceptance Scenarios
1. **Given** a dashboard in Sections view mode, **When** the user adds the slideshow card and configures a network storage path containing images, **Then** the card displays photos from that location in a rotating slideshow
2. **Given** the slideshow is running, **When** the configured transition duration elapses, **Then** the next photo appears using the selected transition effect
3. **Given** the user configures the card with specific border settings, **When** the slideshow displays, **Then** photos appear with or without borders as configured
4. **Given** the user selects a transition type, **When** photos change, **Then** the transition animates according to the selected effect (fade, slide, etc.)
5. **Given** the user sets a duration between transitions, **When** a photo is displayed, **Then** it remains visible for the configured duration before transitioning

### Edge Cases
- What happens when the network storage path is unreachable or invalid?
- How does the system handle an empty photo directory?
- What happens when photos have different aspect ratios or orientations?
- How does the card behave when the network connection is slow or interrupted?
- What happens if the configured transition duration is extremely short or long?
- How does the card handle unsupported image file formats?

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Card MUST support Home Assistant's new Sections view type as a dashboard component
- **FR-002**: Card MUST allow users to configure a network storage path for photo source
- **FR-003**: Card MUST load and display images from the configured network storage location
- **FR-004**: Card MUST automatically cycle through photos in a continuous slideshow
- **FR-005**: Card MUST support 10 transition effects between photos: Fade, Slide Left, Slide Right, Slide Up, Slide Down, Zoom, Flip, Dissolve, Wipe
- **FR-006**: Card MUST allow configuration of transition duration (time taken to transition between photos)
- **FR-007**: Card MUST allow configuration of display duration (time each photo remains visible)
- **FR-008**: Card MUST allow users to enable or disable photo borders
- **FR-009**: Card MUST persist user configuration settings in Home Assistant configuration files
- **FR-010**: Card MUST handle network storage access errors gracefully with user-friendly error messages
- **FR-011**: Card MUST support both light and dark Home Assistant themes
- **FR-012**: Card MUST maintain aspect ratio of photos using letterbox mode with blurred padding bars that match the displayed photo
- **FR-013**: Card MUST allow users to configure whether slideshow auto-starts on dashboard load or requires manual start via play button
- **FR-014**: System MUST validate network storage path accessibility before attempting to load images
- **FR-015**: Card MUST display loading state while fetching photos from network storage
- **FR-016**: Card MUST support image formats: JPEG, PNG, WebP, and HEIC

### Key Entities *(include if feature involves data)*
- **Slideshow Card**: A custom Home Assistant dashboard card with user-configurable settings for photo display, transitions, timing, and styling
- **Photo Source**: Network storage location containing image files to be displayed in the slideshow
- **Card Configuration**: User settings including storage path, transition type, transition duration, display duration, border settings
- **Transition Effect**: Visual animation style applied when changing from one photo to the next

---

## Review & Acceptance Checklist
*GATE: Automated checks run during main() execution*

### Content Quality
- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

### Requirement Completeness
- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

---

## Execution Status
*Updated by main() during processing*

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed

---