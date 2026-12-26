// After a form fails its checks: move to the field that needs fixing and bring it to the middle of
// the screen. On phones the Send button is far below the first fields, so without this it looks like
// nothing happened. Centering also keeps the field clear of the fixed top bar.
export function focusField(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "center" });
}
