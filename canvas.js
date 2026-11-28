function createPaintSurface(canvas, clearButton) {
  const context = canvas.getContext('2d');
  const painted = new Set();

  function paintPixel(x, y, fill) {
    const index = y * canvas.width + x;
    if (fill === null) {
      context.clearRect(x, y, 1, 1);
      painted.delete(index);
    } else {
      context.fillStyle = fill;
      context.fillRect(x, y, 1, 1);
      painted.add(index);
    }
    clearButton.disabled = painted.size === 0;
  }

  function clearPixels() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    painted.clear();
    clearButton.disabled = true;
  }

  return { paintPixel, clearPixels };
}
