import { fixture, expect } from '@open-wc/testing';
import '../../src/slideshow-card.js';
import { SlideshowCard } from '../../src/slideshow-card.js';
import { SlideshowCardConfig } from '../../src/types.js';

describe('Card Lifecycle', () => {
  it('should create card element', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    expect(el).to.be.instanceOf(SlideshowCard);
  });

  it('should set config', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    el.setConfig(config);
    expect(el.config).to.deep.equal(config);
  });

  it('should apply default config values', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    el.setConfig(config);
    expect(el.transition).to.equal('fade');
    expect(el.transitionDuration).to.equal(500);
    expect(el.displayDuration).to.equal(5000);
  });

  it('should update config', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config1: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos1',
    };
    const config2: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos2',
      transition: 'slide_left',
    };

    el.setConfig(config1);
    expect(el.config.media_folder).to.equal('/media/photos1');

    el.setConfig(config2);
    expect(el.config.media_folder).to.equal('/media/photos2');
    expect(el.transition).to.equal('slide_left');
  });

  it('should return grid options for Sections view', () => {
    const gridOptions = SlideshowCard.getGridOptions();
    expect(gridOptions).to.have.property('columns', 4);
    expect(gridOptions).to.have.property('min_columns', 3);
    expect(gridOptions).to.have.property('rows', 3);
    expect(gridOptions).to.have.property('min_rows', 2);
  });

  it('should throw error for invalid config', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const invalidConfig = {
      type: 'wrong-type',
    } as SlideshowCardConfig;

    expect(() => el.setConfig(invalidConfig)).to.throw();
  });
});