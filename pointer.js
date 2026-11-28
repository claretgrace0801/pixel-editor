function bindPointerDrawing(canvas, paint, moveCursor) {
  let pointer = null;
  let lastPixel = null;

  canvas.addEventListener('pointerdown', (event) => {
    if (pointer !== null || event.button !== 0) return;
    const pixel = canvasPixelAt(canvas, event.clientX, event.clientY);
    if (!pixel) return;

    pointer = event.pointerId;
    lastPixel = pixel;
    canvas.setPointerCapture(pointer);
    moveCursor(...pixel);
    paint(...pixel);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer) return;
    const pixel = canvasPixelAt(canvas, event.clientX, event.clientY);
    if (pixel) paintStroke(lastPixel ?? pixel, pixel, paint);
    lastPixel = pixel;
  });

  canvas.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    lastPixel = null;
  });
}
