import { fixture, expect } from '@open-wc/testing';
import '../../src/slideshow-card.js';
import { SlideshowCard } from '../../src/slideshow-card.js';
import { SlideshowCardConfig } from '../../src/types.js';

describe('Slideshow Playback', () => {
  let el: SlideshowCard;

  beforeEach(async () => {
    el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test-photos',
    };
    el.setConfig(config);
  });

  it('should start playing automatically', async () => {
    await el.updateComplete;
    expect(el.isPlaying).to.be.true;
  });

  it('should pause slideshow', async () => {
    await el.updateComplete;
    el.pause();
    expect(el.isPlaying).to.be.false;
  });

  it('should resume slideshow', async () => {
    await el.updateComplete;
    el.pause();
    el.play();
    expect(el.isPlaying).to.be.true;
  });

  it('should go to next photo', async () => {
    await el.updateComplete;
    const initialIndex = el.currentIndex;
    el.next();
    expect(el.currentIndex).to.equal(initialIndex + 1);
  });

  it('should go to previous photo', async () => {
    await el.updateComplete;
    el.next(); // Move forward first
    const currentIndex = el.currentIndex;
    el.previous();
    expect(el.currentIndex).to.equal(currentIndex - 1);
  });

  it('should wrap to first photo after last', async () => {
    await el.updateComplete;
    el.currentIndex = el.photos.length - 1;
    el.next();
    expect(el.currentIndex).to.equal(0);
  });

  it('should wrap to last photo from first', async () => {
    await el.updateComplete;
    el.currentIndex = 0;
    el.previous();
    expect(el.currentIndex).to.equal(el.photos.length - 1);
  });

  it('should update progress indicator', async () => {
    await el.updateComplete;
    el.currentIndex = 2;
    const expectedProgress = 2 / (el.photos.length - 1);
    expect(el.progress).to.be.closeTo(expectedProgress, 0.01);
  });
});