export function whenElementReady(id, cb, { tries = 40, interval = 50 } = {}) {
  let n = 0;
  const tick = () => {
    const el = document.getElementById(id);
    if (el) {
      cb(el);
      return;
    }
    if (++n < tries) {
      setTimeout(tick, interval);
    }
  };
  tick();
}

export function scrollToAnchorWhenReady(id) {
  whenElementReady(id, (el) => {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
