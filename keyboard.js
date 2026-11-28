function bindKeyboardDrawing(canvas, paint) {
  const board = canvas.parentElement;
  const directions = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  };
  let cursor = [0, 0];

  function moveCursor(x, y) {
    cursor = [x, y];
    board.style.setProperty('--cursor-left', `${x * 100 / canvas.width}%`);
    board.style.setProperty('--cursor-top', `${y * 100 / canvas.height}%`);
  }

  canvas.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      paint(...cursor);
    } else if (Object.hasOwn(directions, event.key)) {
      event.preventDefault();
      const [dx, dy] = directions[event.key];
      const x = Math.min(canvas.width - 1, Math.max(0, cursor[0] + dx));
      const y = Math.min(canvas.height - 1, Math.max(0, cursor[1] + dy));
      moveCursor(x, y);
    }
  });

  return moveCursor;
}
