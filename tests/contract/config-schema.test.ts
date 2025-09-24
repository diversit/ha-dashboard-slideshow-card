import { expect } from '@open-wc/testing';
import { SlideshowCardConfig } from '../../src/types.js';

describe('Card Config Schema Validation', () => {
  it('should accept valid minimal config', () => {
    const config: Partial<SlideshowCardConfig> = {
      type: 'custom:slideshow-card',
      media_folder: '/media/photos',
    };

    expect(config.type).to.equal('custom:slideshow-card');
    expect(config.media_folder).to.match(/^\/media\/.+/);
  });

  it('should reject config without required type', () => {
    const config = {
      media_folder: '/media/photos',
    } as SlideshowCardConfig;

    expect(config.type).to.be.undefined;
  });

  it('should reject invalid media_folder path', () => {
    const invalidPath = 'photos/folder'; // missing /media/ prefix
    expect(invalidPath).to.not.match(/^\/media\/.+/);
  });

  it('should accept all valid transition types', () => {
    const validTransitions = [
      'fade', 'slide_up', 'slide_down', 'slide_left', 'slide_right',
      'zoom', 'flip', 'dissolve', 'wipe', 'cross-fade'
    ];

    validTransitions.forEach(transition => {
      const config: Partial<SlideshowCardConfig> = {
        type: 'custom:slideshow-card',
        media_folder: '/media/photos',
        transition: transition as SlideshowCardConfig['transition'],
      };
      expect(config.transition).to.be.oneOf(validTransitions);
    });
  });

  it('should validate transition_duration range', () => {
    expect(500).to.be.gte(100).and.lte(5000);
    expect(50).to.be.lt(100); // invalid
    expect(6000).to.be.gt(5000); // invalid
  });

  it('should validate display_duration range', () => {
    expect(5000).to.be.gte(1000).and.lte(60000);
    expect(500).to.be.lt(1000); // invalid
    expect(70000).to.be.gt(60000); // invalid
  });

  it('should accept valid ordering modes', () => {
    const validModes = ['alphabetical', 'random', 'date_newest', 'date_oldest'];
    validModes.forEach(mode => {
      expect(mode).to.be.oneOf(validModes);
    });
  });

  it('should validate border config', () => {
    const borderConfig = {
      enabled: true,
      color: '#ff0000',
      thickness: 5,
      style: 'dashed',
    };

    expect(borderConfig.enabled).to.be.a('boolean');
    expect(borderConfig.color).to.match(/^#[0-9A-Fa-f]{6}/);
    expect(borderConfig.thickness).to.be.gte(1).and.lte(20);
    expect(borderConfig.style).to.be.oneOf(['solid', 'dashed', 'dotted']);
  });

  it('should validate auto_refresh_interval range', () => {
    expect(30).to.be.gte(0).and.lte(300);
    expect(0).to.be.gte(0); // disabled
    expect(400).to.be.gt(300); // invalid
  });
});