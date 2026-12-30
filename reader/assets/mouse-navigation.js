export function useReviewNavigation(React, mode, step, restore) {
  const history = React.useRef({ entries: [], index: -1, restoring: false });

  React.useEffect(() => {
    const state = history.current;
    const pane = document.querySelector(".min-h-0.overflow-y-auto");
    if (!pane) return;

    let entry = state.entries[state.index];
    if (state.restoring) {
      state.restoring = false;
      pane.scrollTop = entry.top;
    } else if (!entry || entry.mode !== mode || (mode === "Tour" && entry.step !== step)) {
      entry = { mode, step, top: pane.scrollTop };
      state.entries.splice(++state.index, Infinity, entry);
    }

    function rememberScroll() {
      entry.top = pane.scrollTop;
    }

    function navigate(event) {
      if (event.button !== 3 && event.button !== 4) return;
      if (document.querySelector('[role="dialog"], dialog[open]')) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.type !== "mouseup" || state.restoring) return;

      const index = state.index + (event.button === 3 ? -1 : 1);
      const target = state.entries[index];
      if (!target) return;
      rememberScroll();
      state.index = index;
      state.restoring = true;
      restore(target);
    }

    const events = ["mousedown", "mouseup", "auxclick"];
    pane.addEventListener("scroll", rememberScroll);
    for (const type of events) window.addEventListener(type, navigate, true);
    return () => {
      pane.removeEventListener("scroll", rememberScroll);
      for (const type of events) window.removeEventListener(type, navigate, true);
    };
  }, [mode, step]);
}
