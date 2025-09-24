import { fixture, expect } from '@open-wc/testing';
import '../../src/slideshow-card.js';
import { SlideshowCard } from '../../src/slideshow-card.js';
import { SlideshowCardConfig } from '../../src/types.js';

describe('Auto-Refresh', () => {
  let el: SlideshowCard;

  beforeEach(async () => {
    el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
  });

  it('should enable auto-refresh by default', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };
    el.setConfig(config);
    await el.updateComplete;

    expect(el.autoRefreshInterval).to.equal(30);
    expect(el.autoRefreshEnabled).to.be.true;
  });

  it('should disable auto-refresh when set to 0', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
      auto_refresh_interval: 0,
    };
    el.setConfig(config);
    await el.updateComplete;

    expect(el.autoRefreshEnabled).to.be.false;
  });

  it('should use custom refresh interval', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
      auto_refresh_interval: 60,
    };
    el.setConfig(config);
    await el.updateComplete;

    expect(el.autoRefreshInterval).to.equal(60);
  });

  it('should manually refresh photos', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };
    el.setConfig(config);
    await el.updateComplete;

    const initialCount = el.photos.length;
    await el.refresh();
    // In a real test, we'd mock the API to return different photos
    expect(el.photos).to.have.lengthOf.at.least(initialCount);
  });

  it('should stop auto-refresh when card is removed', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
      auto_refresh_interval: 10,
    };
    el.setConfig(config);
    await el.updateComplete;

    el.disconnectedCallback();
    expect(el.autoRefreshTimer).to.be.undefined;
  });
});