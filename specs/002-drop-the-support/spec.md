# Feature Specification: Remove HEIC Support and Add Sections View Grid Sizing

**Feature Branch**: `002-drop-the-support`
**Created**: 2025-09-23
**Status**: Draft
**Input**: User description: "drop the support for HEIC images. Allow proper sizing in a Sections view by implementing the 'getGridOptions' function. Use minimum of 2 rows and 3 columns."

## Clarifications

### Session 2025-09-23
- Q: Should the heic2any library dependency be removed from the project? → A: Yes - Remove heic2any library completely (no HEIC support needed)
- Q: What should happen when a folder contains only HEIC images (no supported formats)? → A: Ignore the unsupported file and continue to the next file
- Q: How should the card behave if getGridOptions() is not supported in older HA versions? → A: Ignore - only support HA versions with getGridOptions
- Q: What happens if the Sections view grid is smaller than 2x3 cells? → A: Card uses available space (ignores minimum)

## User Scenarios & Testing *(mandatory)*

### Primary User Story
As a Home Assistant user, I want the slideshow card to properly size itself in the Sections view dashboard layout without requiring HEIC image support, so that the card displays at an appropriate size (minimum 2 rows by 3 columns) and I only use commonly supported image formats.

### Acceptance Scenarios
1. **Given** the card is added to a Sections view dashboard, **When** the dashboard renders, **Then** the card occupies at least 2 rows and 3 columns of grid space
2. **Given** the card is configured with a folder containing HEIC images, **When** the card loads photos, **Then** HEIC images are ignored and not displayed in the slideshow
3. **Given** the card implements grid sizing, **When** users resize the card in the Sections view editor, **Then** the card respects the minimum size constraints
4. **Given** the card only supports JPEG, PNG, and WebP formats, **When** a user views the slideshow, **Then** only these supported formats are loaded and displayed

### Edge Cases
- What happens when a folder contains only HEIC images (no supported formats)? → Card silently skips all HEIC files and shows no images (handled by FR-008)
- How does the card behave if grid options are not available in older HA versions? → Card requires HA version with getGridOptions() support (FR-011)
- What happens if the Sections view grid is smaller than 2x3 cells? → Card adapts to use available space gracefully (FR-012)

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Card MUST remove all HEIC image format support from the codebase
- **FR-002**: Card MUST NOT load, convert, or display HEIC format images
- **FR-003**: Card MUST support only JPEG, PNG, and WebP image formats
- **FR-004**: Card MUST implement getGridOptions() function for Sections view sizing
- **FR-005**: Card MUST specify minimum grid size of 2 rows and 3 columns via getGridOptions() as a preferred size
- **FR-011**: Card MUST require Home Assistant version that supports getGridOptions() (Sections view compatible version)
- **FR-006**: Card MUST display at the specified minimum size (2x3) when grid space allows, otherwise use available space
- **FR-012**: Card MUST gracefully adapt to grids smaller than 2x3 by using all available space
- **FR-007**: Card MUST filter out HEIC images during media folder scanning and skip to next supported file
- **FR-008**: Card MUST silently ignore unsupported formats and continue processing supported images
- **FR-009**: Card MUST update configuration documentation to remove HEIC format references
- **FR-010**: System MUST remove heic2any library dependency completely from the project

### Key Entities *(include if feature involves data)*
- **Grid Options**: Configuration object returned by getGridOptions() specifying minimum rows and columns for card layout in Sections view
- **Supported Formats**: Reduced list of image formats (JPEG, PNG, WebP only) that the card will process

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