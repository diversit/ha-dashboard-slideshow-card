# Feature Specification: Home Assistant Dashboard Slideshow Card

**Feature Branch**: `001-build-a-custom`
**Created**: 2025-09-23
**Status**: Draft
**Input**: User description: "Build a custom card for a Home Assistant dashboard to display a slideshow of photos. The photos are stored on a configurable network storage path. The slideshow must be configurable with different transistions, transistion duration, duration between transistion,with and without border, etc."

## Execution Flow (main)
```
1. Parse user description from Input
   → If empty: ERROR "No feature description provided"
2. Extract key concepts from description
   → Identify: actors, actions, data, constraints
3. For each unclear aspect:
   → Mark with [NEEDS CLARIFICATION: specific question]
4. Fill User Scenarios & Testing section
   → If no clear user flow: ERROR "Cannot determine user scenarios"
5. Generate Functional Requirements
   → Each requirement must be testable
   → Mark ambiguous requirements
6. Identify Key Entities (if data involved)
7. Run Review Checklist
   → If any [NEEDS CLARIFICATION]: WARN "Spec has uncertainties"
   → If implementation details found: ERROR "Remove tech details"
8. Return: SUCCESS (spec ready for planning)
```

---

## ⚡ Quick Guidelines
- ✅ Focus on WHAT users need and WHY
- ❌ Avoid HOW to implement (no tech stack, APIs, code structure)
- 👥 Written for business stakeholders, not developers

### Section Requirements
- **Mandatory sections**: Must be completed for every feature
- **Optional sections**: Include only when relevant to the feature
- When a section doesn't apply, remove it entirely (don't leave as "N/A")

### For AI Generation
When creating this spec from a user prompt:
1. **Mark all ambiguities**: Use [NEEDS CLARIFICATION: specific question] for any assumption you'd need to make
2. **Don't guess**: If the prompt doesn't specify something (e.g., "login system" without auth method), mark it
3. **Think like a tester**: Every vague requirement should fail the "testable and unambiguous" checklist item
4. **Common underspecified areas**:
   - User types and permissions
   - Data retention/deletion policies
   - Performance targets and scale
   - Error handling behaviors
   - Integration requirements
   - Security/compliance needs

---

## Clarifications

### Session 2025-09-23
- Q: What transition effects should the slideshow support? → A: Fade, Slide (4 directions), Zoom, Flip, Dissolve, Wipe
- Q: How should photos be displayed when aspect ratios don't match the card? → A: Contain with blurred padding bars matching the photo
- Q: How should photos be ordered in the slideshow? → A: Configurable (user selects ordering method)
- Q: Should the slideshow have playback controls? → A: Full controls (Play/Pause/Prev/Next/Progress indicator)
- Q: What format should the network storage path use? → A: Home Assistant media folder path (/media/photos)
- Q: What border properties should be configurable? → A: Color, thickness, and style (solid/dashed/dotted)
- Q: Which photo formats must the slideshow support? → A: JPEG, PNG, WEBP

## User Scenarios & Testing *(mandatory)*

### Primary User Story
As a Home Assistant user, I want to display a slideshow of photos from my network storage on my dashboard, so that I can view my personal photo collection while monitoring my smart home. The slideshow should be visually appealing with smooth transitions between photos and customizable display settings.

### Acceptance Scenarios
1. **Given** the card is added to a dashboard using a Sections view, **When** I configure a valid Home Assistant media folder path containing photos, **Then** the slideshow displays photos from that location automatically
2. **Given** the slideshow is running, **When** the configured transition duration elapses, **Then** the next photo appears using the selected transition effect
6. **Given** the slideshow is displaying, **When** I click the Previous button, **Then** the slideshow shows the previous photo with the configured transition
7. **Given** the slideshow is running, **When** I click the Pause button, **Then** the slideshow stops advancing and the current photo remains displayed
8. **Given** new photos are added to the media folder, **When** the slideshow rotates to the next photo, **Then** the newly added photos should be included in the selection
2. **Given** the slideshow is running, **When** a photo transition occurs, **Then** the selected transition effect is applied with the configured transition duration
3. **Given** I configure the card settings, **When** I select a specific transition type, **Then** all subsequent photo changes use that transition effect
4. **Given** the slideshow is displaying photos, **When** I enable border settings, **Then** each photo displays with the configured border style
5. **Given** I set a duration between transitions, **When** a photo is displayed, **Then** the next photo appears after the configured delay period

### Edge Cases
- What happens when the media folder path is invalid or inaccessible? → Display error message in card
- How does the system handle when no photos are found in the configured path? → Display "No photos found" message
- What happens if a photo file is corrupted or in an unsupported format? → Skip the photo and log a warning
- How does the slideshow behave when only one photo exists in the media folder? → Display single photo without transitions, controls still available
- What happens when new photos are added to the folder while slideshow is running? → The new photos must automatically be added to the slideshow
- How does the card handle very large photo files that may impact performance? → Display loading indicator while photo loads

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Card MUST support Home Assistant's new Sections view type as a dashboard component
- **FR-002**: Card MUST display photos in a continuous slideshow from a user-configured Home Assistant media folder path (format: /media/folder-name)
- **FR-003**: Card MUST support configurable transition effects between photos: Fade, Slide (4 directions: up, down, left, right), Zoom, Flip, Dissolve, and Wipe
- **FR-004**: Card MUST allow configuration of transition duration (time taken to complete the transition effect)
- **FR-005**: Card MUST allow configuration of duration between transitions (how long each photo displays before transitioning)
- **FR-006**: Card MUST support optional border display around photos
- **FR-007**: Card MUST support border customization with configurable color, thickness (in pixels), and style (solid, dashed, or dotted)
- **FR-008**: Card MUST display an appropriate error message when the media folder path is invalid or inaccessible
- **FR-009**: Card MUST handle missing or empty photo directories gracefully
- **FR-010**: Card MUST support JPEG, PNG, and WEBP photo formats
- **FR-011**: Card MUST integrate with Home Assistant dashboard configuration system
- **FR-012**: Card MUST persist configuration settings when dashboard is reloaded
- **FR-013**: Card MUST display photos maintaining original aspect ratio (contain mode) with blurred padding bars that match the photo when letterboxing is needed
- **FR-014**: Card MUST access photos through Home Assistant's media folder system (authentication handled by Home Assistant)
- **FR-015**: Card MUST support configurable photo ordering with options: alphabetical (by filename), random shuffle, and date modified (newest or oldest first)
- **FR-016**: Slideshow MUST automatically start when card loads and provide full playback controls: Play/Pause button, Previous/Next navigation buttons, and progress indicator showing current position in slideshow
- **FR-017**: Card MUST support manual photo refresh via a refresh button in the card controls
- **FR-018**: Card MUST persist user configuration settings in Home Assistant configuration files
- **FR-019**: Card MUST support both light and dark Home Assistant themes

### Key Entities *(include if feature involves data)*
- **Slideshow Card**: A custom Home Assistant dashboard card with user-configurable settings for photo display, transitions, timing, and styling
- **Slideshow Card Configuration**: User-defined settings including network storage path, transition type, transition duration, display duration, border enabled/disabled, and border properties
- **Photo Item**: Individual photo from network storage with properties like file path, format, dimensions, and load status
- **Media Folder Path**: Home Assistant media folder path specified by user (e.g., /media/vacation-photos)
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