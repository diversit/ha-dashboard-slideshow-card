import { Photo, OrderingMode } from '../types.js';

export function orderPhotos(photos: Photo[], mode: OrderingMode): Photo[] {
  const copy = [...photos];

  switch (mode) {
    case 'alphabetical':
      return copy.sort((a, b) => a.name.localeCompare(b.name));

    case 'date_newest':
      return copy.sort((a, b) => b.modified - a.modified);

    case 'date_oldest':
      return copy.sort((a, b) => a.modified - b.modified);

    case 'random':
      // Fisher-Yates shuffle
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;

    default:
      return copy;
  }
}