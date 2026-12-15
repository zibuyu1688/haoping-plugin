(function () {
  if (window.__haopingListPageLoaded) return;
  window.__haopingListPageLoaded = true;

  if (location.href.includes("rate.1688.com/remark/")) {
    return;
  }

  const REVIEW_SELECTOR = [
    'q-button[href*="rate.1688.com/remark/"]',
    'a[href*="rate.1688.com/remark/"]',
    "q-button",
    "a",
    "button",
    '[role="button"]'
  ].join(",");

  const NEXT_SELECTOR = [
    "button.ui-page-next",
    "button#right",
    'button[aria-label*="下一页"]',
    '.ui-page-next',
    '[aria-label*="下一页"]',
    'q-icon[type="right"]',
    "lu-pagination",
    "q-pagination"
  ].join(",");

  const state = {
    running: false,
    busy: false,
    currentTradeId: "",
    completed: 0,
    pageCompleted: 0,
    failed: 0,
    pageTurns: 0,
    pageSignature: "",
    waitCount: 0,
    lastMessage: "等待开始"
  };

  let panel;
  let observer;
  let runnerTimer;
  let heartbeatTimer;

  function touchPanel() {
    if (panel && panel.isConnected) {
      panel.setAttribute("data-haoping-heartbeat", String(Date.now()));
    }
  }

  function startPanelHeartbeat() {
    touchPanel();
    if (!heartbeatTimer) {
      heartbeatTimer = setInterval(touchPanel, 1000);
    }
  }

  function normalizeUrl(rawUrl) {
    try {
      return new URL(rawUrl, location.href).href;
    } catch (error) {
      return rawUrl;
    }
  }

  function isReviewButton(element) {
    const text = (element.textContent || "").replace(/\s+/g, "");
    const href = element.getAttribute("href") || element.href || "";
    return text.includes("评价买家") || href.includes("rate.1688.com/remark/");
  }

  function findHref(element) {
    const direct =
      element.getAttribute("href") ||
      element.getAttribute("data-href") ||
      element.getAttribute("url") ||
      element.href ||
      "";
    if (direct) return direct;

    const withHref = element.closest("[href]");
    if (withHref) return withHref.getAttribute("href") || withHref.href || "";

    const row = element.closest("tr, .list-row, .table-cell, .action-wrapper, .action-box") || element.parentElement;
    if (!row) return "";
    const child = row.querySelector('[href*="rate.1688.com/remark/"]');
    return child ? child.getAttribute("href") || child.href || "" : "";
  }

  function getReviewButtons(processedTradeIds) {
    const seen = new Set();
    return Array.from(document.querySelectorAll(REVIEW_SELECTOR))
      .filter(isReviewButton)
      .map((element) => {
        const url = normalizeUrl(findHref(element));
        const tradeId = window.Haoping.getTradeId(url);
        return { element, url, tradeId };
      })
      .filter((item) => {
        if (!item.url || !item.tradeId) return false;
        if (seen.has(item.tradeId)) return false;
        seen.add(item.tradeId);
        return !processedTradeIds.includes(item.tradeId);
      });
  }

  function hasReviewArea() {
    return Array.from(document.querySelectorAll(REVIEW_SELECTOR)).some(isReviewButton);
  }

  function isDisabledNext(button) {
    if (!button) return true;
    const target = button.closest("button") || button;
    const className = button.className || "";
    return (
      target.disabled ||
      target.getAttribute("aria-disabled") === "true" ||
      /\b(disabled|ui-page-disabled|q-disabled)\b/.test(String(className))
    );
  }

  function collectDeep(root, selector, results = []) {
    if (!root) return results;

    if (root.querySelectorAll) {
      results.push(...root.querySelectorAll(selector));
      root.querySelectorAll("*").forEach((element) => {
        if (element.shadowRoot) {
          collectDeep(element.shadowRoot, selector, results);
        }
      });
    }

    return results;
  }

  function isNextLike(element) {
    if (!element) return false;
    const text = (element.textContent || "").replace(/\s+/g, "");
    const className = String(element.className || "");
    const aria = element.getAttribute && (element.getAttribute("aria-label") || "");
    const id = element.id || "";
    const type = element.getAttribute && (element.getAttribute("type") || "");
    const tag = element.localName || "";

    return (
      id === "right" ||
      type === "right" ||
      aria.includes("下一页") ||
      className.includes("ui-page-next") ||
      tag === "lu-pagination" ||
      tag === "q-pagination" ||
      text === ">" ||
      text === "›"
    );
  }

  function findNextButton() {
    const elements = collectDeep(document, NEXT_SELECTOR);
    const candidates = elements
      .map((element) => element.closest && element.closest("button") ? element.closest("button") : element)
      .filter(isNextLike);

    return candidates.find((button) => !isDisabledNext(button));
  }

  function getPageSize() {
    const pagers = Array.from(document.querySelectorAll("q-pagination, lu-pagination"));
    const attrValue = pagers
      .map((pager) => pager.getAttribute("pagesize") || pager.getAttribute("per") || "")
      .find((value) => /^(10|20|30|40)$/.test(value));

    if (attrValue) return Number(attrValue);

    const selectors = [".q-select-label", ".q-select-selector"];
    const text = selectors
      .map((selector) => Array.from(document.querySelectorAll(selector)).map((node) => node.textContent || "").join(" "))
      .join(" ");
    const match = text.match(/\b(10|20|30|40)\b/);
    return match ? Number(match[1]) : 10;
  }

  function getPageSignature() {
    const current =
      document.querySelector(".ui-page-current, .ui-page-active, .active.ui-page, button[aria-current='page']") ||
      Array.from(document.querySelectorAll("button, .ui-page")).find((node) => {
        const text = (node.textContent || "").trim();
        return text && node.className && String(node.className).includes("active");
      });
    const currentText = current ? (current.textContent || "").trim() : "";
    const next = findNextButton();
    const nextLabel = next ? next.getAttribute("aria-label") || "" : "";
    return `${currentText}|${nextLabel}`;
  }

  function resetPageCounterIfChanged() {
    const signature = getPageSignature();
    if (signature && signature !== state.pageSignature) {
      state.pageSignature = signature;
      state.pageCompleted = 0;
    }
  }

  function dispatchPointer(element, type) {
    if (!window.PointerEvent) return;

    const rect = element.getBoundingClientRect();
    element.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        button: 0
      })
    );
  }

  function dispatchMouse(element, type) {
    const rect = element.getBoundingClientRect();
    const clientX = rect.left + rect.width / 2;
    const clientY = rect.top + rect.height / 2;

    element.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX,
        clientY,
        button: 0,
        buttons: type === "mouseup" ? 0 : 1
      })
    );
  }

  async function clickNextButton(button) {
    button.scrollIntoView({ block: "center", inline: "center" });
    await window.Haoping.sleep(250);

    const root = button.shadowRoot || button;
    const innerNext = collectDeep(root, 'button#right, button.ui-page-next, button[aria-label*="下一页"], q-icon[type="right"]')
      .map((element) => element.closest && element.closest("button") ? element.closest("button") : element)
      .find((element) => !isDisabledNext(element));
    const clickBase = innerNext || button;
    const icon = clickBase.querySelector && clickBase.querySelector('q-icon[type="right"]');
    const svg = clickBase.querySelector && clickBase.querySelector("svg");
    const rect = clickBase.getBoundingClientRect();
    const pointTarget = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    const nearRightTarget = document.elementFromPoint(rect.right - Math.max(8, rect.width * 0.2), rect.top + rect.height / 2);
    const targets = [pointTarget, nearRightTarget, svg, icon, clickBase, button].filter(Boolean);

    for (const target of targets) {
      dispatchPointer(target, "pointerover");
      dispatchMouse(target, "mouseover");
      dispatchPointer(target, "pointerdown");
      dispatchMouse(target, "mousedown");
      dispatchMouse(target, "mouseup");
      dispatchPointer(target, "pointerup");
      target.click();
      await window.Haoping.sleep(120);
    }
  }

  function renderPanel() {
    if (!panel && !hasReviewArea()) return;

    if (!panel) {
      document.getElementById("haoping-extension-panel")?.remove();
      panel = document.createElement("div");
      panel.id = "haoping-extension-panel";
      panel.attachShadow({ mode: "open" });
      document.documentElement.appendChild(panel);
    }

    startPanelHeartbeat();

    panel.shadowRoot.innerHTML = `
      <style>
        :host { all: initial; }
        .box {
          position: fixed;
          right: 18px;
          bottom: 18px;
          z-index: 2147483647;
          width: 230px;
          padding: 12px;
          border: 1px solid #d8dee9;
          border-radius: 8px;
          background: #ffffff;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.18);
          color: #1f2937;
          font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .title { font-weight: 700; margin-bottom: 6px; }
        .status { color: #4b5563; min-height: 38px; }
        .meta { color: #6b7280; margin-top: 6px; }
        .buttons { display: flex; gap: 8px; margin-top: 10px; }
        button {
          flex: 1;
          height: 32px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          background: #f8fafc;
          color: #111827;
          cursor: pointer;
          font: inherit;
        }
        button.primary {
          border-color: #ff6a00;
          background: #ff6a00;
          color: white;
        }
      </style>
      <div class="box">
        <div class="title">好评插件</div>
        <div class="status">${state.lastMessage}</div>
        <div class="meta">已完成 ${state.completed} 条，本页 ${state.pageCompleted}/${getPageSize()}，失败 ${state.failed} 条，翻页 ${state.pageTurns} 次</div>
        <div class="buttons">
          <button class="primary" data-action="${state.running ? "stop" : "start"}">${state.running ? "暂停" : "开始"}</button>
          <button data-action="clear">清记录</button>
        </div>
      </div>
    `;

    panel.shadowRoot.querySelector('[data-action="start"]')?.addEventListener("click", start);
    panel.shadowRoot.querySelector('[data-action="stop"]')?.addEventListener("click", stop);
    panel.shadowRoot.querySelector('[data-action="clear"]')?.addEventListener("click", clearRecords);
  }

  function setMessage(message) {
    state.lastMessage = message;
    renderPanel();
  }

  async function clearRecords() {
    await window.Haoping.setStorage({
      processedTradeIds: [],
      phraseCursor: 0,
      phraseRoundUsed: []
    });
    state.completed = 0;
    state.failed = 0;
    setMessage("已清空完成记录和评价语使用记录");
  }

  async function start() {
    const config = await window.Haoping.getConfig();
    if (!config.autoReview) {
      state.running = false;
      setMessage("请先在插件弹窗勾选自动评价");
      return;
    }

    state.running = true;
    await window.Haoping.setStorage({ enabled: true });
    setMessage("已开始，正在查找可评价订单");
    scheduleRun(200);
  }

  async function stop() {
    state.running = false;
    state.busy = false;
    clearTimeout(runnerTimer);
    await window.Haoping.setStorage({ enabled: false });
    setMessage("已暂停");
  }

  function scheduleRun(delay = 800) {
    clearTimeout(runnerTimer);
    runnerTimer = setTimeout(() => {
      runQueue().catch((error) => {
        state.busy = false;
        if (window.Haoping.isContextInvalidated(error)) {
          setMessage("插件已更新，正在刷新页面");
          window.Haoping.reloadForValidContext();
          return;
        }
        setMessage(`运行出错：${error.message || error}`);
      });
    }, delay);
  }

  async function openReview(item) {
    state.busy = true;
    state.waitCount = 0;
    state.currentTradeId = item.tradeId;
    setMessage(`正在评价订单 ${item.tradeId}`);

    await window.Haoping.sendMessage({
      type: "OPEN_REVIEW_TAB",
      url: item.url,
      tradeId: item.tradeId
    });
  }

  async function turnPageOrStop() {
    resetPageCounterIfChanged();

    const pageSize = getPageSize();
    if (state.pageCompleted < pageSize) {
      state.waitCount += 1;
      setMessage(`本页已完成 ${state.pageCompleted}/${pageSize}，继续等待评价按钮`);
      scheduleRun(Math.min(4000, 1200 + state.waitCount * 300));
      return;
    }

    const nextButton = findNextButton();
    if (!nextButton) {
      if (!hasReviewArea()) {
        setMessage("正在等待订单列表加载");
        scheduleRun(2000);
        return;
      }

      state.running = false;
      await window.Haoping.setStorage({ enabled: false });
      setMessage("当前没有更多可评价订单，已停止");
      return;
    }

    state.pageTurns += 1;
    state.pageCompleted = 0;
    state.waitCount = 0;
    setMessage("本页已处理完，正在打开下一页");
    await clickNextButton(nextButton);
    await window.Haoping.sleep(1500);

    const changedSignature = getPageSignature();
    if (changedSignature === state.pageSignature) {
      const retryButton = findNextButton();
      if (retryButton) {
        setMessage("正在重试点击下一页");
        await clickNextButton(retryButton);
      }
    }

    state.pageSignature = getPageSignature();
    scheduleRun(3500);
  }

  async function runQueue() {
    const config = await window.Haoping.getConfig();
    state.running = Boolean(config.enabled);

    if (!panel && !hasReviewArea()) return;

    resetPageCounterIfChanged();
    renderPanel();

    if (!state.running || state.busy) return;

    const processedTradeIds = Array.isArray(config.processedTradeIds)
      ? config.processedTradeIds
      : [];
    const items = getReviewButtons(processedTradeIds);

    if (items.length > 0) {
      await openReview(items[0]);
      return;
    }

    await turnPageOrStop();
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type !== "REVIEW_DONE") return;

    window.Haoping.getConfig().then((config) => {
      state.busy = false;
      state.currentTradeId = "";

      if (message.status === "skipped") {
        state.failed += 1;
        setMessage(`连续失败 2 次，已跳过订单 ${message.tradeId || ""}，正在刷新`);
      } else if (message.status === "failed") {
        state.failed += 1;
        setMessage(`评价失败，继续下一条：${message.reason || "页面未完成"}`);
      } else {
        state.completed += 1;
        state.pageCompleted += 1;
        setMessage(`已完成订单 ${message.tradeId || ""}，准备下一条`);
      }

      if (state.running) {
        if (state.pageCompleted >= getPageSize()) {
          setMessage(`本页已完成 ${state.pageCompleted} 条，准备翻页`);
          setTimeout(() => {
            turnPageOrStop().catch((error) => {
              state.busy = false;
              setMessage(`翻页出错：${error.message || error}`);
            });
          }, config.delayMs || 1200);
        } else {
          scheduleRun(config.delayMs || 1200);
        }
      }
    });
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes.enabled) return;

    if (changes.enabled.newValue) {
      state.running = true;
      setMessage("已开启，正在查找可评价订单");
      scheduleRun(200);
    } else {
      state.running = false;
      state.busy = false;
      clearTimeout(runnerTimer);
      setMessage("已暂停");
    }
  });

  async function init() {
    const config = await window.Haoping.getConfig();
    state.running = Boolean(config.enabled);

    if (hasReviewArea()) {
      renderPanel();
    } else {
      document.getElementById("haoping-extension-panel")?.remove();
    }

    observer = new MutationObserver(() => {
      if (!panel && hasReviewArea()) {
        renderPanel();
      }

      if (panel && state.running && !state.busy) scheduleRun(1000);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });

    if (panel && state.running) {
      scheduleRun(1000);
    }
  }

  init();
})();
