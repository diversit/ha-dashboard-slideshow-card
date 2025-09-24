import { MediaBrowseResponse, MediaItem, MediaResolveResponse, Photo, PhotoFormat } from '../types.js';
import { HomeAssistant } from '../types/ha-types.js';

export class MediaAPIClient {
  private hass?: HomeAssistant;

  constructor(hass?: HomeAssistant) {
    this.hass = hass;
  }

  async browse(mediaFolder: string): Promise<MediaBrowseResponse> {
    if (!this.hass) {
      throw new Error('Home Assistant instance not available');
    }

    const mediaContentId = `media-source://media_source/local${mediaFolder.replace('/media', '')}`;

    try {
      const response = await this.hass.callWS<MediaBrowseResponse>({
        type: 'media_source/browse_media',
        media_content_id: mediaContentId,
      });

      return response;
    } catch (error) {
      throw new Error(`Failed to browse media folder: ${error}`);
    }
  }

  async resolve(mediaContentId: string): Promise<MediaResolveResponse> {
    if (!this.hass) {
      throw new Error('Home Assistant instance not available');
    }

    try {
      const response = await this.hass.callWS<MediaResolveResponse>({
        type: 'media_source/resolve_media',
        media_content_id: mediaContentId,
      });

      return response;
    } catch (error) {
      throw new Error(`Failed to resolve media: ${error}`);
    }
  }

  filterImages(items: MediaItem[]): MediaItem[] {
    return items.filter((item) => item.media_class === 'image');
  }

  filterSupportedFormats(items: MediaItem[]): MediaItem[] {
    const supportedFormats = ['image/jpeg', 'image/png', 'image/webp'];
    return items.filter((item) => supportedFormats.includes(item.media_content_type));
  }

  toPhoto(item: MediaItem): Photo {
    const format = this.getFormat(item.media_content_type);
    const modified = item.last_modified ? new Date(item.last_modified).getTime() : Date.now();

    return {
      url: item.media_content_id,
      name: item.title,
      modified,
      format,
      loaded: false,
    };
  }

  getFormat(mimeType: string): PhotoFormat {
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) {
      return 'jpeg';
    } else if (mimeType.includes('png')) {
      return 'png';
    } else if (mimeType.includes('webp')) {
      return 'webp';
    }
    return 'jpeg'; // default
  }

  async getPhotos(mediaFolder: string): Promise<Photo[]> {
    const browseResult = await this.browse(mediaFolder);
    const imageItems = this.filterImages(browseResult.children);
    const supportedItems = this.filterSupportedFormats(imageItems);

    const photos = await Promise.all(
      supportedItems.map(async (item) => {
        const resolved = await this.resolve(item.media_content_id);
        return {
          ...this.toPhoto(item),
          url: resolved.url,
        };
      })
    );

    return photos;
  }
}