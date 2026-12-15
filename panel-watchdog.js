(function () {
  if (window.__haopingPanelWatchdog) return;
  window.__haopingPanelWatchdog = true;

  const panelSelector = "#haoping-extension-panel, #haoping-review-panel";
  const staleAfterMs = 4500;

  setInterval(() => {
    document.querySelectorAll(panelSelector).forEach((panel) => {
      const heartbeat = Number(panel.getAttribute("data-haoping-heartbeat") || 0);
      if (!heartbeat || Date.now() - heartbeat > staleAfterMs) {
        panel.remove();
      }
    });
  }, 1000);
})();
