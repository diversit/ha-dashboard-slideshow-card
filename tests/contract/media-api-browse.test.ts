import { expect } from '@open-wc/testing';
import { MediaBrowseResponse, MediaItem } from '../../src/types.js';

describe('Media API Browse Contract', () => {
  it('should have correct response structure for browse endpoint', () => {
    const mockResponse: MediaBrowseResponse = {
      title: 'vacation-photos',
      media_class: 'directory',
      media_content_type: 'directory',
      media_content_id: 'media-source://media_source/local/vacation-photos',
      can_play: false,
      can_expand: true,
      children: [],
    };

    expect(mockResponse).to.have.property('title');
    expect(mockResponse).to.have.property('media_class');
    expect(mockResponse).to.have.property('children').that.is.an('array');
  });

  it('should validate media item structure', () => {
    const mockItem: MediaItem = {
      title: 'photo1.jpg',
      media_class: 'image',
      media_content_type: 'image/jpeg',
      media_content_id: 'media-source://media_source/local/vacation-photos/photo1.jpg',
      can_play: true,
      can_expand: false,
      thumbnail: '/api/media_source/resolve?media_content_id=...',
      filesize: 2048576,
      last_modified: '2025-09-20T10:30:00Z',
    };

    expect(mockItem.media_class).to.equal('image');
    expect(mockItem.media_content_type).to.match(/^image\//);
    expect(mockItem.can_play).to.be.true;
  });

  it('should handle empty children array', () => {
    const emptyResponse: MediaBrowseResponse = {
      title: 'empty-folder',
      media_class: 'directory',
      media_content_type: 'directory',
      media_content_id: 'media-source://media_source/local/empty',
      can_play: false,
      can_expand: true,
      children: [],
    };

    expect(emptyResponse.children).to.be.an('array').that.is.empty;
  });

  it('should validate supported image formats', () => {
    const formats = ['image/jpeg', 'image/png', 'image/webp'];
    formats.forEach(format => {
      expect(format).to.match(/^image\/(jpeg|png|webp)$/);
    });
  });

  it('should reject unsupported formats', () => {
    const unsupported = 'image/gif';
    expect(unsupported).to.not.match(/^image\/(jpeg|png|webp)$/);
  });
});