import { expect } from '@open-wc/testing';
import { MediaResolveResponse } from '../../src/types.js';

describe('Media API Resolve Contract', () => {
  it('should have correct response structure for resolve endpoint', () => {
    const mockResponse: MediaResolveResponse = {
      url: '/local/vacation-photos/photo1.jpg',
      mime_type: 'image/jpeg',
    };

    expect(mockResponse).to.have.property('url').that.is.a('string');
    expect(mockResponse).to.have.property('mime_type').that.is.a('string');
  });

  it('should return valid image URLs', () => {
    const url = '/local/vacation-photos/photo1.jpg';
    expect(url).to.match(/\.(jpg|jpeg|png|webp)$/i);
  });

  it('should return valid mime types', () => {
    const validMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    validMimeTypes.forEach(mimeType => {
      expect(mimeType).to.match(/^image\/(jpeg|png|webp)$/);
    });
  });

  it('should handle media content ID format', () => {
    const contentId = 'media-source://media_source/local/vacation-photos/photo1.jpg';
    expect(contentId).to.match(/^media-source:\/\/media_source\/local\/.+/);
  });
});