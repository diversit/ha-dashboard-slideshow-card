import { fixture, expect } from '@open-wc/testing';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../src/slideshow-card.js';
import { SlideshowCard } from '../../src/slideshow-card.js';
import { SlideshowCardConfig, TransitionType } from '../../src/types.js';

describe('Transition Visual Tests', () => {
  const transitions: TransitionType[] = [
    'fade', 'slide_up', 'slide_down', 'slide_left', 'slide_right',
    'zoom', 'flip', 'dissolve', 'wipe', 'cross-fade'
  ];

  transitions.forEach(transition => {
    it(`should render ${transition} transition correctly`, async () => {
      const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
      const config: SlideshowCardConfig = {
        type: 'custom:slideshow-card',
        media_folder: '/media/test',
        transition,
        transition_duration: 500,
      };

      el.setConfig(config);
      await el.updateComplete;

      await visualDiff(el, `transition-${transition}`);
    });
  });

  it('should maintain 60fps during fade transition', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
      transition: 'fade',
      transition_duration: 500,
    };

    el.setConfig(config);
    await el.updateComplete;

    const startTime = performance.now();
    let frameCount = 0;

    const checkFrame = () => {
      frameCount++;
      const elapsed = performance.now() - startTime;

      if (elapsed < 500) {
        requestAnimationFrame(checkFrame);
      } else {
        const fps = (frameCount / elapsed) * 1000;
        expect(fps).to.be.gte(60);
      }
    };

    el.next();
    requestAnimationFrame(checkFrame);
  });

  it('should not cause layout shift during transitions', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
      transition: 'slide_left',
    };

    el.setConfig(config);
    await el.updateComplete;

    const initialRect = el.getBoundingClientRect();
    el.next();
    await new Promise(resolve => setTimeout(resolve, 600));

    const finalRect = el.getBoundingClientRect();
    expect(finalRect.width).to.equal(initialRect.width);
    expect(finalRect.height).to.equal(initialRect.height);
  });
});