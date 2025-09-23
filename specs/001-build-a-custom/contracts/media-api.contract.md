# Media API Contract

## Browse Media Folder

**Endpoint**: `GET /api/media_source/browse`

**Purpose**: Fetch list of photos from Home Assistant media folder

### Request

**Method**: GET
**Headers**:
```
Authorization: Bearer {ha_token}
Content-Type: application/json
```

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| media_content_id | string | ✅ | Media folder path (e.g., `media-source://media_source/local/vacation-photos`) |

**Example Request**:
```
GET /api/media_source/browse?media_content_id=media-source://media_source/local/vacation-photos
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

### Response

**Success (200 OK)**:
```json
{
  "title": "vacation-photos",
  "media_class": "directory",
  "media_content_type": "directory",
  "media_content_id": "media-source://media_source/local/vacation-photos",
  "can_play": false,
  "can_expand": true,
  "children": [
    {
      "title": "photo1.jpg",
      "media_class": "image",
      "media_content_type": "image/jpeg",
      "media_content_id": "media-source://media_source/local/vacation-photos/photo1.jpg",
      "can_play": true,
      "can_expand": false,
      "thumbnail": "/api/media_source/resolve?media_content_id=...",
      "filesize": 2048576,
      "last_modified": "2025-09-20T10:30:00Z"
    }
  ]
}
```

**Error (404 Not Found)**:
```json
{
  "error": "media_source_not_found",
  "message": "Media source not found"
}
```

**Error (401 Unauthorized)**:
```json
{
  "error": "unauthorized",
  "message": "Unauthorized"
}
```

### Response Schema

**MediaBrowseResponse**:
| Field | Type | Description |
|-------|------|-------------|
| title | string | Folder name |
| media_class | string | Type: "directory" or "image" |
| media_content_type | string | MIME type |
| media_content_id | string | Unique ID for media item |
| can_play | boolean | Whether item is playable |
| can_expand | boolean | Whether item has children |
| children | MediaItem[] | Array of media items |

**MediaItem**:
| Field | Type | Description |
|-------|------|-------------|
| title | string | File name |
| media_class | string | "image" for photos |
| media_content_type | string | MIME type (image/jpeg, image/png, image/webp) |
| media_content_id | string | Unique ID for resolving URL |
| can_play | boolean | true for images |
| thumbnail | string | Thumbnail URL path |
| filesize | number | File size in bytes (optional) |
| last_modified | string | ISO 8601 timestamp (optional) |

## Resolve Media URL

**Endpoint**: `GET /api/media_source/resolve`

**Purpose**: Get actual URL for media content

### Request

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| media_content_id | string | ✅ | Media content ID from browse response |

**Example Request**:
```
GET /api/media_source/resolve?media_content_id=media-source://media_source/local/vacation-photos/photo1.jpg
```

### Response

**Success (200 OK)**:
```json
{
  "url": "/local/vacation-photos/photo1.jpg",
  "mime_type": "image/jpeg"
}
```

## Contract Tests

### Test Cases

**TC-001: Valid media folder returns photo list**
- Request: Browse valid media folder
- Expected: 200 OK with children array containing image items
- Assertion: Response matches MediaBrowseResponse schema

**TC-002: Invalid media folder returns 404**
- Request: Browse non-existent folder
- Expected: 404 with error object
- Assertion: Error contains "media_source_not_found"

**TC-003: Unauthorized request returns 401**
- Request: Browse without valid token
- Expected: 401 with error object
- Assertion: Error contains "unauthorized"

**TC-004: Media resolve returns valid URL**
- Request: Resolve valid media_content_id
- Expected: 200 with url and mime_type
- Assertion: URL is string, mime_type matches image/*

**TC-005: Filter images only from children**
- Request: Browse folder with mixed content
- Expected: Only items with media_class="image" processed
- Assertion: Non-image items ignored

**TC-006: Support JPEG, PNG, WEBP formats**
- Request: Browse folder with various formats
- Expected: JPEG, PNG, WEBP items included
- Assertion: Other formats (GIF, BMP, etc.) ignored

### Implementation Notes

- Media content IDs follow pattern: `media-source://media_source/local/{path}`
- URLs returned by resolve are relative to HA instance
- Authentication handled automatically by HA frontend
- Polling for changes requires re-browsing the folder