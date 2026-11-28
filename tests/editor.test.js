const result = document.querySelector('#result');
const frame = document.createElement('iframe');
frame.title = 'Pixel Editor under test';
frame.width = '720';
frame.height = '850';
frame.src = '../index.html';
frame.addEventListener('load', runChecks, { once: true });
document.body.append(frame);

function runChecks() {
  const editor = frame.contentDocument;
  const page = frame.contentWindow;
  const canvas = editor.querySelector('#art');
  const context = canvas.getContext('2d');
  const clear = editor.querySelector('#clear');
  const pencil = editor.querySelector('[data-tool="pencil"]');
  const eraser = editor.querySelector('[data-tool="eraser"]');
  const color = editor.querySelector('#color');
  const checks = [];
  let failures = 0;

  function check(name, run) {
    try {
      run();
      checks.push(`PASS ${name}`);
    } catch (error) {
      failures += 1;
      checks.push(`FAIL ${name}: ${error.message}`);
    }
  }

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function pixel(x, y) {
    return Array.from(context.getImageData(x, y, 1, 1).data).join(',');
  }

  function press(key) {
    const event = new page.KeyboardEvent('keydown', { key, cancelable: true });
    canvas.dispatchEvent(event);
    return event.defaultPrevented;
  }

  function point(type, x, y, pointerId = 1) {
    const bounds = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new page.PointerEvent(type, {
      pointerId,
      clientX: bounds.left + (x + 0.5) * bounds.width / canvas.width,
      clientY: bounds.top + (y + 0.5) * bounds.height / canvas.height,
    }));
  }

  check('Keyboard drawing clamps to both canvas edges', () => {
    assert(clear.disabled, 'Clear should start disabled');
    canvas.focus();
    assert(editor.activeElement === canvas, 'Canvas should accept focus');
    assert(press('ArrowLeft'), 'Arrow key should prevent scrolling');
    press('ArrowUp');
    assert(press(' '), 'Space should prevent scrolling');
    assert(pixel(0, 0) === '102,80,216,255', 'Expected default pencil color at the origin');
    for (let step = 0; step < 17; step += 1) {
      press('ArrowRight');
      press('ArrowDown');
    }
    press(' ');
    assert(pixel(15, 15) === '102,80,216,255', 'Expected pencil color at the bottom right');
    assert(!clear.disabled, 'Clear should enable after drawing');
  });

  check('Erase removes pixels and changing color reselects the pencil', () => {
    eraser.click();
    assert(eraser.getAttribute('aria-pressed') === 'true', 'Eraser should be selected');
    canvas.focus();
    press(' ');
    assert(pixel(15, 15) === '0,0,0,0', 'Erased pixels should be transparent');
    assert(!clear.disabled, 'Clear should stay enabled while other pixels remain');
    for (let step = 0; step < 15; step += 1) {
      press('ArrowLeft');
      press('ArrowUp');
    }
    press(' ');
    assert(clear.disabled, 'Clear should disable after erasing the final pixel');
    color.value = '#ff3300';
    color.dispatchEvent(new page.Event('input'));
    assert(pencil.getAttribute('aria-pressed') === 'true', 'Changing color should select Pencil');
    press(' ');
    assert(pixel(0, 0) === '255,51,0,255', 'The pencil should use the selected color');
  });

  check('Pointer handlers fill a fast drag and break the line outside the board', () => {
    // Synthetic PointerEvents have no active browser pointer to capture.
    let capturedPointer;
    const capture = canvas.setPointerCapture;
    canvas.setPointerCapture = (id) => { capturedPointer = id; };
    try {
      point('pointerdown', 2, 3);
      assert(capturedPointer === 1, 'The canvas should request pointer capture');
      point('pointermove', 9, 3, 2);
      assert(pixel(9, 3) === '0,0,0,0', 'An unrelated pointer should be ignored');
      point('pointermove', 9, 3);
      for (let x = 2; x <= 9; x += 1) {
        assert(pixel(x, 3) === '255,51,0,255', `Missing stroke pixel at x=${x}`);
      }
      point('pointermove', 16, 3);
      point('pointermove', 12, 3);
      assert(pixel(10, 3) === '0,0,0,0', 'Reentry should leave the gap unpainted');
      assert(pixel(12, 3) === '255,51,0,255', 'Reentry should paint the new position');
      point('lostpointercapture', 12, 3);
      point('pointermove', 14, 3);
      assert(pixel(14, 3) === '0,0,0,0', 'Movement after capture loss should not draw');
    } finally {
      canvas.setPointerCapture = capture;
    }
  });

  check('Clear empties the canvas and returns focus to the selected tool', () => {
    clear.focus();
    clear.click();
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    assert(data.every((channel) => channel === 0), 'Clear should remove every drawn pixel');
    assert(clear.disabled, 'Clear should disable itself');
    assert(editor.activeElement === pencil, 'Focus should move to the selected tool');
  });

  result.textContent = checks.join('\n');
  result.dataset.status = failures ? 'failed' : 'passed';
}
