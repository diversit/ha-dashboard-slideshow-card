import { fixture, expect } from '@open-wc/testing';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../src/slideshow-card.js';
import { SlideshowCard } from '../../src/slideshow-card.js';
import { SlideshowCardConfig } from '../../src/types.js';

describe('Theme Visual Tests', () => {
  it('should render correctly in light theme', async () => {
    document.documentElement.style.setProperty('--card-background-color', '#ffffff');
    document.documentElement.style.setProperty('--primary-text-color', '#000000');

    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
    };

    el.setConfig(config);
    await el.updateComplete;

    await visualDiff(el, 'theme-light');
  });

  it('should render correctly in dark theme', async () => {
    document.documentElement.style.setProperty('--card-background-color', '#1c1c1c');
    document.documentElement.style.setProperty('--primary-text-color', '#ffffff');

    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
    };

    el.setConfig(config);
    await el.updateComplete;

    await visualDiff(el, 'theme-dark');
  });

  it('should use Home Assistant CSS variables', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
    };

    el.setConfig(config);
    await el.updateComplete;

    const styles = getComputedStyle(el);
    const backgroundColor = styles.getPropertyValue('background');

    expect(backgroundColor).to.include('var(--card-background-color');
  });

  it('should adapt controls to theme', async () => {
    const el = await fixture<SlideshowCard>('<slideshow-card></slideshow-card>');
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/test',
    };

    el.setConfig(config);
    await el.updateComplete;

    const controls = el.shadowRoot?.querySelector('.controls');
    expect(controls).to.not.be.null;

    const controlStyles = getComputedStyle(controls as Element);
    expect(controlStyles.color).to.equal('white'); // Controls use white on dark overlay
  });
});