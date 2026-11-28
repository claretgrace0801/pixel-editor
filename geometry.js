function canvasPixelAt(canvas, clientX, clientY) {
  const bounds = canvas.getBoundingClientRect();
  const x = Math.floor((clientX - bounds.left) * canvas.width / bounds.width);
  const y = Math.floor((clientY - bounds.top) * canvas.height / bounds.height);
  return x >= 0 && x < canvas.width && y >= 0 && y < canvas.height ? [x, y] : null;
}

// Fill the cells between pointer events so fast drags stay continuous.
function paintStroke(from, to, paint) {
  const [startX, startY] = from;
  const dx = to[0] - startX;
  const dy = to[1] - startY;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);

  for (let step = 0; step <= steps; step += 1) {
    paint(
      Math.round(startX + dx * step / steps),
      Math.round(startY + dy * step / steps),
    );
  }
}
