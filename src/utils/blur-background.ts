export function createBlurredBackground(imageUrl: string): string {
  return `
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: -10%;
      left: -10%;
      width: 120%;
      height: 120%;
      background-image: url(${imageUrl});
      background-size: cover;
      background-position: center;
      filter: blur(20px);
      transform: scale(1.1);
      z-index: -1;
    }
  `;
}

export function applyBlurredBackground(container: HTMLElement, imageUrl: string): void {
  const background = document.createElement('div');
  background.style.position = 'absolute';
  background.style.top = '-10%';
  background.style.left = '-10%';
  background.style.width = '120%';
  background.style.height = '120%';
  background.style.backgroundImage = `url(${imageUrl})`;
  background.style.backgroundSize = 'cover';
  background.style.backgroundPosition = 'center';
  background.style.filter = 'blur(20px)';
  background.style.transform = 'scale(1.1)';
  background.style.zIndex = '-1';

  container.style.position = 'relative';
  container.style.overflow = 'hidden';

  const existingBackground = container.querySelector('.blur-background');
  if (existingBackground) {
    existingBackground.remove();
  }

  background.classList.add('blur-background');
  container.insertBefore(background, container.firstChild);
}