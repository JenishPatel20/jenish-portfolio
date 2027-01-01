/** Waits until the browser has drawn the current state, so heavy work never holds up a click. */
export const afterPaint = () =>
  new Promise<void>((resolve) => {
    // Hidden tabs get no frames, so don't wait for one forever.
    const fallback = setTimeout(resolve, 200);
    requestAnimationFrame(() => {
      clearTimeout(fallback);
      setTimeout(resolve);
    });
  });
