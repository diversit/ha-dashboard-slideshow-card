import { expect } from '@open-wc/testing';
import { MediaAPIClient } from '../../src/utils/media-api.js';
import { Photo } from '../../src/types.js';

describe('Media API Client', () => {
  let client: MediaAPIClient;

  beforeEach(() => {
    client = new MediaAPIClient();
  });

  it('should browse media folder', async () => {
    // This will fail until implemented
    const result = await client.browse('/media/photos');
    expect(result).to.have.property('children');
    expect(result.children).to.be.an('array');
  });

  it('should filter only image files', async () => {
    // Mock response with mixed content
    const mockItems = [
      { media_class: 'image', media_content_type: 'image/jpeg' },
      { media_class: 'video', media_content_type: 'video/mp4' },
      { media_class: 'image', media_content_type: 'image/png' },
    ];

    const filtered = client.filterImages(mockItems);
    expect(filtered).to.have.lengthOf(2);
    expect(filtered.every(item => item.media_class === 'image')).to.be.true;
  });

  it('should support JPEG, PNG, WEBP formats', async () => {
    const mockItems = [
      { media_class: 'image', media_content_type: 'image/jpeg' },
      { media_class: 'image', media_content_type: 'image/png' },
      { media_class: 'image', media_content_type: 'image/webp' },
      { media_class: 'image', media_content_type: 'image/gif' }, // should filter out
    ];

    const filtered = client.filterSupportedFormats(mockItems);
    expect(filtered).to.have.lengthOf(3);
  });

  it('should resolve media URL', async () => {
    const contentId = 'media-source://media_source/local/photos/test.jpg';
    const result = await client.resolve(contentId);
    expect(result).to.have.property('url');
    expect(result).to.have.property('mime_type');
  });

  it('should handle browse errors gracefully', async () => {
    try {
      await client.browse('/media/nonexistent');
      expect.fail('Should have thrown error');
    } catch (error) {
      expect(error).to.be.instanceOf(Error);
    }
  });

  it('should convert media items to Photo objects', () => {
    const mockItem = {
      title: 'test.jpg',
      media_content_id: 'media-source://media_source/local/photos/test.jpg',
      media_content_type: 'image/jpeg',
      last_modified: '2025-09-20T10:30:00Z',
    };

    const photo: Photo = client.toPhoto(mockItem);
    expect(photo).to.have.property('name', 'test.jpg');
    expect(photo).to.have.property('format', 'jpeg');
    expect(photo).to.have.property('loaded', false);
  });

  it('should detect photo format from mime type', () => {
    expect(client.getFormat('image/jpeg')).to.equal('jpeg');
    expect(client.getFormat('image/png')).to.equal('png');
    expect(client.getFormat('image/webp')).to.equal('webp');
  });
});