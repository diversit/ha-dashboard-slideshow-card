import { fixture, expect } from '@open-wc/testing';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../src/slideshow-card.js';
import { SlideshowCard } from '../../src/slideshow-card.js';
import { SlideshowCardConfig, BorderStyle } from '../../src/types.js';

describe('Border Visual Tests', () => {
  const borderStyles: BorderStyle[] = ['solid', 'dashed', 'dotted'];

  borderStyles.forEach(style => {
    it(`should render ${style} border correctly`, async () => {
      const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
      const config: SlideshowCardConfig = {
        type: 'custom:slideshow-card',
        media_folder: '/media/test',
        border: {
          enabled: true,
          color: '#ff0000',
          thickness: 5,
          style,
        },
      };

      el.setConfig(config);
      await el.updateComplete;

      await visualDiff(el, `border-${style}`);
    });
  });

  it('should render without border when disabled', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
      border: {
        enabled: false,
      },
    };

    el.setConfig(config);
    await el.updateComplete;

    await visualDiff(el, 'border-disabled');
  });

  it('should apply custom border color', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
      border: {
        enabled: true,
        color: '#00ff00',
        thickness: 3,
        style: 'solid',
      },
    };

    el.setConfig(config);
    await el.updateComplete;

    const photoContainer = el.shadowRoot?.querySelector('.photo-container') as HTMLElement;
    const borderColor = getComputedStyle(photoContainer).borderColor;

    expect(borderColor).to.include('0, 255, 0'); // RGB for #00ff00
  });

  it('should apply custom border thickness', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
      border: {
        enabled: true,
        thickness: 10,
      },
    };

    el.setConfig(config);
    await el.updateComplete;

    const photoContainer = el.shadowRoot?.querySelector('.photo-container') as HTMLElement;
    const borderWidth = getComputedStyle(photoContainer).borderWidth;

    expect(borderWidth).to.equal('10px');
  });
});