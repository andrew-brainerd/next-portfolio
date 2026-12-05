// The game screens' own boxes only cover the visible viewport; mobile browsers show the page background
// around them while toolbars resize and on overscroll. `!important` beats the body's theme class.
export const ScreenBackground = () => (
  <style>{'html, body { background-color: var(--color-bt-night) !important; }'}</style>
);
