# Contract: Media Loading

## Overview
Defines how the card loads photos from network storage via Home Assistant media source API.

## Media Source Query

### Browse Media Folder
**Operation**: List photos in configured folder

**Input**:
```typescript
{
  type: 'media_source/browse_media',
  media_content_id: string // e.g., 'media-source://media_source/local/photos'
}
```

**Output**:
```typescript
{
  media_class: 'directory' | 'image',
  media_content_type: string,
  title: string,
  media_content_id: string,
  can_play: boolean,
  can_expand: boolean,
  children?: MediaItem[]
}

interface MediaItem {
  media_class: 'image',
  media_content_type: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic',
  title: string,
  media_content_id: string,
  thumbnail?: string
}
```

**Contract**:
- MUST use hass.callWS() to query media source
- MUST filter children to only image media_class
- MUST handle empty folder (children = [])
- MUST handle inaccessible folder (error thrown)
- SHOULD cache results for 30 seconds

**Error Handling**:
```typescript
try {
  const result = await hass.callWS({ type: 'media_source/browse_media', ... });
} catch (err) {
  // Handle folder not found, permission denied, etc.
  throw new MediaLoadError(err.message);
}
```

---

## Image URL Resolution

### Resolve Media URL
**Operation**: Convert media_content_id to authenticated URL

**Input**:
```typescript
{
  media_content_id: string // From browse_media response
}
```

**Output**:
```typescript
string // Authenticated image URL
```

**Contract**:
- MUST use hass.fetchWithAuth() wrapper
- URL format: `/api/media_source/resolve?media_content_id={id}`
- MUST include HA auth token automatically (via fetchWithAuth)
- MUST handle URL resolution failures

**Example**:
```typescript
async resolveMediaUrl(mediaContentId: string): Promise<string> {
  const response = await this.hass.fetchWithAuth(
    `/api/media_source/resolve?media_content_id=${encodeURIComponent(mediaContentId)}`
  );
  const data = await response.json();
  return data.url;
}
```

---

## Image Preloading

### Preload Image
**Operation**: Load image into browser cache before display

**Input**:
```typescript
{
  url: string, // Resolved media URL
  format: ImageFormat
}
```

**Output**:
```typescript
{
  loaded: boolean,
  width: number,
  height: number,
  aspectRatio: number
}
```

**Contract**:
- MUST create Image object to trigger browser load
- MUST handle load success (resolve Promise)
- MUST handle load error (reject Promise)
- SHOULD preload next image in background
- MUST convert HEIC if format === 'heic'

**Example**:
```typescript
preloadImage(url: string, format: ImageFormat): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({
      loaded: true,
      width: img.naturalWidth,
      height: img.naturalHeight,
      aspectRatio: img.naturalWidth / img.naturalHeight
    });
    img.onerror = () => reject(new Error('Image load failed'));

    if (format === 'heic') {
      // Convert HEIC to blob URL first
      fetch(url).then(r => r.blob()).then(blob => {
        return convertHeicToJpeg(blob);
      }).then(jpegBlob => {
        img.src = URL.createObjectURL(jpegBlob);
      });
    } else {
      img.src = url;
    }
  });
}
```

---

## HEIC Conversion

### Convert HEIC to JPEG
**Operation**: Convert HEIC blob to browser-compatible format

**Input**:
```typescript
Blob // HEIC image blob
```

**Output**:
```typescript
Blob // JPEG blob
```

**Contract**:
- MUST use heic2any library for conversion
- MUST convert to 'image/jpeg' format
- MUST maintain image quality (quality: 0.9)
- SHOULD cache conversion result
- MUST handle conversion errors gracefully

**Example**:
```typescript
async convertHeicToJpeg(heicBlob: Blob): Promise<Blob> {
  const heic2any = await import('heic2any');
  const result = await heic2any({
    blob: heicBlob,
    toType: 'image/jpeg',
    quality: 0.9
  });
  return Array.isArray(result) ? result[0] : result;
}
```

---

## Format Detection

### Detect Image Format
**Operation**: Determine image format from file/response

**Input**:
```typescript
{
  filename: string,
  mimeType?: string
}
```

**Output**:
```typescript
ImageFormat // 'jpeg' | 'png' | 'webp' | 'heic'
```

**Contract**:
- MUST check file extension first (.jpg, .jpeg, .png, .webp, .heic)
- MUST fall back to MIME type if extension unclear
- MUST default to 'jpeg' if detection fails
- MUST be case-insensitive

**Example**:
```typescript
detectFormat(filename: string, mimeType?: string): ImageFormat {
  const ext = filename.split('.').pop()?.toLowerCase();

  if (ext === 'heic' || mimeType === 'image/heic') return 'heic';
  if (ext === 'webp' || mimeType === 'image/webp') return 'webp';
  if (ext === 'png' || mimeType === 'image/png') return 'png';

  return 'jpeg'; // Default
}
```

---

## Error Contracts

### MediaLoadError
**Thrown When**: Media folder inaccessible or empty

**Properties**:
```typescript
{
  name: 'MediaLoadError',
  message: string,
  folder: string,
  cause?: Error
}
```

**Contract**:
- MUST include user-friendly message
- MUST include folder path for debugging
- MAY include original error as cause

---

### ImageLoadError
**Thrown When**: Individual image fails to load

**Properties**:
```typescript
{
  name: 'ImageLoadError',
  message: string,
  url: string,
  format: ImageFormat,
  cause?: Error
}
```

**Contract**:
- MUST NOT stop slideshow for single image
- SHOULD skip failed image and continue
- MUST log warning for debugging