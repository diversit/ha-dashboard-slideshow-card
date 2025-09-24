import { expect } from '@open-wc/testing';
import { applyTransition, getTransitionCSS } from '../../src/utils/transitions.js';

describe('Transition Utilities', () => {
  it('should apply fade transition', () => {
    const css = getTransitionCSS('fade', 500);
    expect(css).to.include('opacity');
    expect(css).to.include('500ms');
  });

  it('should apply slide_up transition', () => {
    const css = getTransitionCSS('slide_up', 800);
    expect(css).to.include('transform');
    expect(css).to.include('translateY');
    expect(css).to.include('800ms');
  });

  it('should apply slide_down transition', () => {
    const css = getTransitionCSS('slide_down', 800);
    expect(css).to.include('transform');
    expect(css).to.include('translateY');
  });

  it('should apply slide_left transition', () => {
    const css = getTransitionCSS('slide_left', 800);
    expect(css).to.include('transform');
    expect(css).to.include('translateX');
  });

  it('should apply slide_right transition', () => {
    const css = getTransitionCSS('slide_right', 800);
    expect(css).to.include('transform');
    expect(css).to.include('translateX');
  });

  it('should apply zoom transition', () => {
    const css = getTransitionCSS('zoom', 600);
    expect(css).to.include('transform');
    expect(css).to.include('scale');
  });

  it('should apply flip transition', () => {
    const css = getTransitionCSS('flip', 700);
    expect(css).to.include('transform');
    expect(css).to.include('rotateY');
  });

  it('should apply dissolve transition', () => {
    const css = getTransitionCSS('dissolve', 500);
    expect(css).to.include('clip-path');
  });

  it('should apply wipe transition', () => {
    const css = getTransitionCSS('wipe', 500);
    expect(css).to.include('clip-path');
  });

  it('should apply cross-fade transition', () => {
    const css = getTransitionCSS('cross-fade', 500);
    expect(css).to.include('opacity');
  });

  it('should handle transition state machine', () => {
    const element = document.createElement('div');
    applyTransition(element, 'fade', 500);
    expect(element.style.transition).to.include('opacity');
  });
});