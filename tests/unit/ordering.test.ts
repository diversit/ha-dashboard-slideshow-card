import { expect } from '@open-wc/testing';
import { orderPhotos } from '../../src/utils/ordering.js';
import { Photo } from '../../src/types.js';

describe('Ordering Utilities', () => {
  const mockPhotos: Photo[] = [
    { url: '/a.jpg', name: 'z_photo.jpg', modified: 1000, format: 'jpeg', loaded: false },
    { url: '/b.jpg', name: 'a_photo.jpg', modified: 3000, format: 'png', loaded: false },
    { url: '/c.jpg', name: 'm_photo.jpg', modified: 2000, format: 'webp', loaded: false },
  ];

  it('should order alphabetically by name', () => {
    const ordered = orderPhotos(mockPhotos, 'alphabetical');
    expect(ordered[0].name).to.equal('a_photo.jpg');
    expect(ordered[1].name).to.equal('m_photo.jpg');
    expect(ordered[2].name).to.equal('z_photo.jpg');
  });

  it('should order by date newest first', () => {
    const ordered = orderPhotos(mockPhotos, 'date_newest');
    expect(ordered[0].modified).to.equal(3000);
    expect(ordered[1].modified).to.equal(2000);
    expect(ordered[2].modified).to.equal(1000);
  });

  it('should order by date oldest first', () => {
    const ordered = orderPhotos(mockPhotos, 'date_oldest');
    expect(ordered[0].modified).to.equal(1000);
    expect(ordered[1].modified).to.equal(2000);
    expect(ordered[2].modified).to.equal(3000);
  });

  it('should shuffle randomly', () => {
    const ordered1 = orderPhotos(mockPhotos, 'random');
    const ordered2 = orderPhotos(mockPhotos, 'random');

    expect(ordered1).to.have.lengthOf(3);
    expect(ordered2).to.have.lengthOf(3);
    // Random should produce different orders (with high probability)
    const same = ordered1.every((photo, i) => photo.url === ordered2[i].url);
    expect(same).to.be.false; // Will fail occasionally due to randomness
  });

  it('should preserve original array', () => {
    const original = [...mockPhotos];
    orderPhotos(mockPhotos, 'alphabetical');
    expect(mockPhotos).to.deep.equal(original);
  });
});