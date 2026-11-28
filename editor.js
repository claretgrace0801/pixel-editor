const canvas = document.querySelector('#art');
const board = canvas.parentElement;
const color = document.querySelector('#color');
const clear = document.querySelector('#clear');
const tools = document.querySelectorAll('[data-tool]');
const surface = createPaintSurface(canvas, clear);
let tool = 'pencil';

board.style.setProperty('--cell-size', `${100 / canvas.width}%`);

function selectTool(nextTool) {
  tool = nextTool;
  for (const button of tools) {
    button.setAttribute('aria-pressed', button.dataset.tool === tool);
  }
}

function paint(x, y) {
  surface.paintPixel(x, y, tool === 'eraser' ? null : color.value);
}

for (const button of tools) {
  button.addEventListener('click', () => selectTool(button.dataset.tool));
}

color.addEventListener('input', () => selectTool('pencil'));

clear.addEventListener('click', () => {
  // Keep keyboard focus on an available control when Clear becomes disabled.
  document.querySelector('[data-tool][aria-pressed="true"]').focus();
  surface.clearPixels();
});

const moveCursor = bindKeyboardDrawing(canvas, paint);
bindPointerDrawing(canvas, paint, moveCursor);
