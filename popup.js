(function () {
  const elements = {
    status: document.querySelector("#status"),
    enabled: document.querySelector("#enabled"),
    delayMs: document.querySelector("#delayMs"),
    submitDelayMs: document.querySelector("#submitDelayMs"),
    closeDelayMs: document.querySelector("#closeDelayMs"),
    save: document.querySelector("#save"),
    clear: document.querySelector("#clear"),
    runCurrent: document.querySelector("#runCurrent"),
    version: document.querySelector("#version")
  };

  async function load() {
    const config = await window.Haoping.getConfig();
    elements.version.textContent = `v${chrome.runtime.getManifest().version}`;
    elements.enabled.checked = Boolean(config.autoReview);
    elements.delayMs.value = config.delayMs;
    elements.submitDelayMs.value = config.submitDelayMs;
    elements.closeDelayMs.value = config.closeDelayMs;
    elements.status.textContent = config.enabled
      ? "正在运行，可在页面面板点击暂停。"
      : config.autoReview
        ? "自动评价已勾选，请点击页面右下角“开始”。"
        : "自动评价未勾选。";
  }

  async function save() {
    const values = {
      autoReview: elements.enabled.checked,
      delayMs: Number(elements.delayMs.value) || window.Haoping.defaults.delayMs,
      submitDelayMs: Number(elements.submitDelayMs.value) || window.Haoping.defaults.submitDelayMs,
      closeDelayMs: Number(elements.closeDelayMs.value) || window.Haoping.defaults.closeDelayMs
    };

    if (!elements.enabled.checked) {
      values.enabled = false;
    }

    await window.Haoping.setStorage(values);
    elements.status.textContent = elements.enabled.checked
      ? "已保存，请点击页面右下角“开始”。"
      : "已关闭自动评价。";
  }

  async function wakeCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id || !tab.url || !tab.url.includes("1688.com")) return;

    try {
      const files = tab.url.includes("rate.1688.com")
        ? ["shared.js", "review-page.js"]
        : ["shared.js", "list-page.js"];

      await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: !tab.url.includes("rate.1688.com") },
        files
      });
      elements.status.textContent = tab.url.includes("rate.1688.com")
        ? "已开始，正在评价页填写内容。"
        : "已开始，正在订单页查找评价按钮。";
    } catch (error) {
      elements.status.textContent = "已开启。请刷新订单列表页后再试。";
    }
  }

  async function clearRecords() {
    await window.Haoping.setStorage({
      processedTradeIds: [],
      phraseCursor: 0,
      phraseRoundUsed: []
    });
    elements.status.textContent = "已清空完成记录和评价语使用记录。";
  }

  elements.save.addEventListener("click", save);
  elements.clear.addEventListener("click", clearRecords);
  elements.runCurrent.addEventListener("click", async () => {
    elements.enabled.checked = true;
    await save();
    await window.Haoping.setStorage({ enabled: true });
    await wakeCurrentTab();
  });
  elements.enabled.addEventListener("change", save);

  load();
})();
