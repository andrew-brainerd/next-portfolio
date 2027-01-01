const WHITE_LEVEL = 244;
/** How far below white an edge pixel has to be before it counts as fully part of the product */
const EDGE_RANGE = 80;
const MIN_WHITE_BORDER = 0.5;
const MIN_PRODUCT_SHARE = 0.05;

/**
 * Makes the white around a product transparent, in place, working inward from the edges so white
 * inside the product stays. Returns false, changing nothing, when the picture has no white
 * background or almost nothing would be left.
 */
export const clearWhiteBackground = (pixels: Uint8ClampedArray, width: number, height: number): boolean => {
  const total = width * height;
  const darkest = (index: number) => Math.min(pixels[index * 4], pixels[index * 4 + 1], pixels[index * 4 + 2]);
  const neighbours = (index: number) => {
    const x = index % width;
    return [
      x > 0 ? index - 1 : -1,
      x < width - 1 ? index + 1 : -1,
      index - width,
      index + width < total ? index + width : -1
    ].filter(next => next >= 0);
  };

  const border: number[] = [];
  for (let index = 0; index < total; index++) {
    const x = index % width;
    if (x === 0 || x === width - 1 || index < width || index >= total - width) border.push(index);
  }

  const queue = border.filter(index => darkest(index) >= WHITE_LEVEL);
  if (queue.length < border.length * MIN_WHITE_BORDER) return false;

  const background = new Uint8Array(total);
  queue.forEach(index => (background[index] = 1));
  for (let head = 0; head < queue.length; head++) {
    neighbours(queue[head]).forEach(next => {
      if (background[next] || darkest(next) < WHITE_LEVEL) return;
      background[next] = 1;
      queue.push(next);
    });
  }
  if (total - queue.length < total * MIN_PRODUCT_SHARE) return false;

  const edge = new Set(queue.flatMap(neighbours).filter(index => !background[index]));
  edge.forEach(index => {
    const alpha = Math.min(1, (255 - darkest(index)) / EDGE_RANGE);
    for (let channel = index * 4; channel < index * 4 + 3; channel++) {
      pixels[channel] = (pixels[channel] - 255 * (1 - alpha)) / alpha;
    }
    pixels[index * 4 + 3] = alpha * 255;
  });
  queue.forEach(index => (pixels[index * 4 + 3] = 0));
  return true;
};
