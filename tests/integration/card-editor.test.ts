import { fixture, expect } from '@open-wc/testing';
import '../../src/editor/card-editor.js';
import { SlideshowCardEditor } from '../../src/editor/card-editor.js';
import { SlideshowCardConfig } from '../../src/types.js';

describe('Card Editor', () => {
  let el: SlideshowCardEditor;

  beforeEach(async () => {
    el = await fixture<SlideshowCardEditor>('<slideshow-card-editor></slideshow-card-editor>');
  });

  it('should create editor element', () => {
    expect(el).to.be.instanceOf(SlideshowCardEditor);
  });

  it('should load config into form', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
      transition: 'slide_left',
      transition_duration: 800,
      display_duration: 6000,
    };

    el.setConfig(config);
    await el.updateComplete;

    const mediaInput = el.shadowRoot?.querySelector('input[name="media_folder"]') as HTMLInputElement;
    expect(mediaInput?.value).to.equal('/media/photos');
  });

  it('should validate media_folder path', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    el.setConfig(config);
    await el.updateComplete;

    const mediaInput = el.shadowRoot?.querySelector('input[name="media_folder"]') as HTMLInputElement;
    mediaInput.value = 'invalid-path';
    mediaInput.dispatchEvent(new Event('input'));

    await el.updateComplete;
    expect(el.isValid).to.be.false;
  });

  it('should emit config-changed event', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    el.setConfig(config);
    await el.updateComplete;

    let changedConfig: SlideshowCardConfig | null = null;
    el.addEventListener('config-changed', ((e: CustomEvent) => {
      changedConfig = e.detail.config;
    }) as EventListener);

    const transitionSelect = el.shadowRoot?.querySelector('select[name="transition"]') as HTMLSelectElement;
    transitionSelect.value = 'zoom';
    transitionSelect.dispatchEvent(new Event('change'));

    await el.updateComplete;
    expect(changedConfig).to.not.be.null;
    expect(changedConfig?.transition).to.equal('zoom');
  });

  it('should show all transition options', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    el.setConfig(config);
    await el.updateComplete;

    const select = el.shadowRoot?.querySelector('select[name="transition"]') as HTMLSelectElement;
    const options = Array.from(select.options).map(o => o.value);

    expect(options).to.include.members([
      'fade', 'slide_up', 'slide_down', 'slide_left', 'slide_right',
      'zoom', 'flip', 'dissolve', 'wipe', 'cross-fade'
    ]);
  });

  it('should toggle border configuration', async () => {
    const config: SlideshowCardConfig = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    el.setConfig(config);
    await el.updateComplete;

    const borderCheckbox = el.shadowRoot?.querySelector('input[name="border_enabled"]') as HTMLInputElement;
    borderCheckbox.checked = true;
    borderCheckbox.dispatchEvent(new Event('change'));

    await el.updateComplete;

    const borderFields = el.shadowRoot?.querySelector('.border-fields');
    expect(borderFields).to.not.be.null;
  });
});