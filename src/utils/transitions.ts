import { TransitionType } from '../types.js';

export function getTransitionCSS(transition: TransitionType, duration: number): string {
  const durationStr = `${duration}ms`;

  switch (transition) {
    case 'fade':
      return `opacity ${durationStr} ease-in-out`;

    case 'slide_up':
      return `transform ${durationStr} ease-in-out; transform: translateY(-100%)`;

    case 'slide_down':
      return `transform ${durationStr} ease-in-out; transform: translateY(100%)`;

    case 'slide_left':
      return `transform ${durationStr} ease-in-out; transform: translateX(-100%)`;

    case 'slide_right':
      return `transform ${durationStr} ease-in-out; transform: translateX(100%)`;

    case 'zoom':
      return `transform ${durationStr} ease-in-out; transform: scale(0)`;

    case 'flip':
      return `transform ${durationStr} ease-in-out; transform: rotateY(90deg)`;

    case 'dissolve':
      return `clip-path ${durationStr} ease-in-out; clip-path: circle(0% at 50% 50%)`;

    case 'wipe':
      return `clip-path ${durationStr} ease-in-out; clip-path: inset(0 100% 0 0)`;

    case 'cross-fade':
      return `opacity ${durationStr} ease-in-out`;

    default:
      return `opacity ${durationStr} ease-in-out`;
  }
}

export function applyTransition(
  element: HTMLElement,
  transition: TransitionType,
  duration: number
): void {
  const css = getTransitionCSS(transition, duration);
  element.style.transition = css;

  switch (transition) {
    case 'fade':
    case 'cross-fade':
      element.style.opacity = '0';
      break;

    case 'slide_up':
      element.style.transform = 'translateY(-100%)';
      break;

    case 'slide_down':
      element.style.transform = 'translateY(100%)';
      break;

    case 'slide_left':
      element.style.transform = 'translateX(-100%)';
      break;

    case 'slide_right':
      element.style.transform = 'translateX(100%)';
      break;

    case 'zoom':
      element.style.transform = 'scale(0)';
      break;

    case 'flip':
      element.style.transform = 'rotateY(90deg)';
      break;

    case 'dissolve':
      element.style.clipPath = 'circle(0% at 50% 50%)';
      break;

    case 'wipe':
      element.style.clipPath = 'inset(0 100% 0 0)';
      break;
  }

  requestAnimationFrame(() => {
    switch (transition) {
      case 'fade':
      case 'cross-fade':
        element.style.opacity = '1';
        break;

      case 'slide_up':
      case 'slide_down':
      case 'slide_left':
      case 'slide_right':
      case 'zoom':
      case 'flip':
        element.style.transform = 'none';
        break;

      case 'dissolve':
        element.style.clipPath = 'circle(100% at 50% 50%)';
        break;

      case 'wipe':
        element.style.clipPath = 'inset(0 0 0 0)';
        break;
    }
  });
}