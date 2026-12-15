(function () {
  if (window.__haopingReviewPageLoadedV2) return;
  window.__haopingReviewPageLoadedV2 = true;

  if (!location.href.includes("rate.1688.com/remark/")) {
    return;
  }

  let started = false;
  let running = false;
  let panel;
  let retryTimer;
  let successClosing = false;
  let heartbeatTimer;

  const SCORE_SELECTOR = [
    '.rank-item[title="非常满意"]',
    ".unit-rankbar .rank-item:nth-child(5)",
    ".unit-rankbar .rank-item:last-child"
  ].join(",");

  const TEXTAREA_SELECTOR = 'textarea.evaluate-text, textarea[name="content"], textarea[placeholder*="买家"]';
  const SUBMIT_SELECTOR = 'a.submit-rank, .submit-rank, a[title="提交评价"]';
  const EDITOR_SELECTOR = ".list-cell-rankeditor";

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

  function renderPanel(message) {
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "haoping-review-panel";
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
          width: 260px;
          padding: 12px;
          border: 1px solid #d8dee9;
          border-radius: 8px;
          background: #ffffff;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.18);
          color: #1f2937;
          font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .title { font-weight: 700; margin-bottom: 6px; }
        .status { color: #4b5563; }
      </style>
      <div class="box">
        <div class="title">好评插件</div>
        <div class="status">${message}</div>
      </div>
    `;
  }

  function isSuccessPage() {
    const text = (document.body && document.body.innerText) || "";
    return /已评价成功|评价成功|评价已成功/.test(text);
  }

  async function closeSuccessPage() {
    if (successClosing) return true;
    if (!isSuccessPage()) return false;

    successClosing = true;
    const config = await window.Haoping.getConfig();
    const tradeId = window.Haoping.getTradeId(location.href);

    renderPanel("评价成功，正在关闭本页");
    await window.Haoping.sleep(config.closeDelayMs || 1200);
    await window.Haoping.markTradeProcessed(tradeId);
    await window.Haoping.sendMessage({
      type: "REVIEW_DONE",
      tradeId,
      status: "submitted"
    });

    return true;
  }

  function waitFor(selector, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(selector);
      if (existing) {
        resolve(existing);
        return;
      }

      const started = Date.now();
      const timer = setInterval(() => {
        const element = document.querySelector(selector);
        if (element) {
          clearInterval(timer);
          resolve(element);
          return;
        }

        if (Date.now() - started > timeoutMs) {
          clearInterval(timer);
          reject(new Error(`找不到页面元素：${selector}`));
        }
      }, 250);
    });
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
        screenX: window.screenX + clientX,
        screenY: window.screenY + clientY,
        button: 0,
        buttons: type === "mouseup" ? 0 : 1
      })
    );
  }

  function setNativeValue(element, value) {
    const descriptor =
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value") ||
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value");
    if (descriptor && descriptor.set) {
      descriptor.set.call(element, value);
    } else {
      element.value = value;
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

  function findFiveStar(editor = document) {
    const titled = editor.querySelector('.rank-item[title="非常满意"]');
    if (titled) return titled;

    const stars = Array.from(editor.querySelectorAll(".unit-rankbar .rank-item"));
    if (stars.length) return stars[stars.length - 1];

    return editor.querySelector(SCORE_SELECTOR);
  }

  async function setFiveStars(star, editor) {
    star = findFiveStar(editor) || star;
    star.scrollIntoView({ block: "center", inline: "center" });
    await window.Haoping.sleep(200);

    dispatchPointer(star, "pointerover");
    dispatchMouse(star, "mouseover");
    dispatchPointer(star, "pointerdown");
    dispatchMouse(star, "mouseover");
    dispatchMouse(star, "mousedown");
    dispatchMouse(star, "mouseup");
    dispatchPointer(star, "pointerup");
    star.click();

    const rankScore = editor.querySelector('input.rank-score[name="starLevel"], input[name="starLevel"]');
    if (rankScore) {
      rankScore.setAttribute("value", "5");
      rankScore.value = "5";
      rankScore.dispatchEvent(new Event("input", { bubbles: true }));
      rankScore.dispatchEvent(new Event("change", { bubbles: true }));
    }

    star.setAttribute("aria-checked", "true");
    star.classList.add("rank-selected", "rank-hover");

    const allStars = Array.from(editor.querySelectorAll(".unit-rankbar .rank-item"));
    allStars.forEach((item) => item.classList.add("rank-hover"));
  }

  function fillTextarea(textarea, content) {
    textarea.scrollIntoView({ block: "center", inline: "center" });
    textarea.focus();
    setNativeValue(textarea, content);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    textarea.dispatchEvent(new Event("change", { bubbles: true }));
    textarea.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: " " }));
    textarea.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true, key: " " }));
    textarea.blur();
  }

  async function notifyFailed(reason) {
    renderPanel(`评价失败：${reason}`);
    const tradeId = window.Haoping.getTradeId(location.href);
    await window.Haoping.sendMessage({
      type: "REVIEW_FAILED",
      tradeId,
      reason
    });
  }

  async function waitForSubmitResult(timeoutMs = 12000) {
    const startedAt = Date.now();
    const failurePattern = /提交失败|评价失败|操作失败|系统繁忙|网络异常/;

    while (Date.now() - startedAt < timeoutMs) {
      if (isSuccessPage()) return true;

      const text = (document.body && document.body.innerText) || "";
      const failure = text.match(failurePattern);
      if (failure) {
        throw new Error(failure[0]);
      }

      await window.Haoping.sleep(300);
    }

    throw new Error("提交后未检测到评价成功");
  }

  async function waitUntilEnabled(timeoutMs = 30000) {
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
      const config = await window.Haoping.getConfig();
      if (config.enabled) return config;

      renderPanel("已进入评价页，等待插件开启");
      await window.Haoping.sleep(500);
    }

    return window.Haoping.getConfig();
  }

  function scheduleSubmit(delay = 500) {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      closeSuccessPage().then((closed) => {
        if (closed) return;

        submitReview().catch((error) => {
          running = false;
          started = false;
          closeSuccessPage().then((success) => {
            if (!success) notifyFailed(error.message || String(error));
          });
        });
      });
    }, delay);
  }

  async function submitReview() {
    if (await closeSuccessPage()) return;
    if (running || started) return;
    running = true;

    renderPanel("正在准备填写评价");

    const config = await waitUntilEnabled();
    if (!config.enabled) {
      running = false;
      renderPanel("插件未开启，打开自动评价后会继续");
      return;
    }

    started = true;

    const tradeId = window.Haoping.getTradeId(location.href);
    const editor = await waitFor(EDITOR_SELECTOR);
    const editorCount = document.querySelectorAll(EDITOR_SELECTOR).length;
    renderPanel(editorCount > 1
      ? `检测到 ${editorCount} 个商品，只评价第 1 个`
      : "正在选择五星，非常满意");

    const star = findFiveStar(editor);
    if (!star) throw new Error("第一个商品找不到五星按钮");
    await setFiveStars(star, editor);

    renderPanel("正在填写第 1 个商品的评价内容");
    const textarea = editor.querySelector(TEXTAREA_SELECTOR);
    if (!textarea) throw new Error("第一个商品找不到评价输入框");
    const phrase = await window.Haoping.nextPhrase();
    fillTextarea(textarea, phrase);

    const rankScore = editor.querySelector('input.rank-score[name="starLevel"], input[name="starLevel"]');
    if ((rankScore && rankScore.value !== "5") || !textarea.value.trim()) {
      await window.Haoping.sleep(500);
      await setFiveStars(star, editor);
      fillTextarea(textarea, phrase);
    }

    if ((rankScore && rankScore.value !== "5") || !textarea.value.trim()) {
      throw new Error("五星或评价内容没有写入成功");
    }

    renderPanel("正在提交评价");
    const submit = await waitFor(SUBMIT_SELECTOR);
    await window.Haoping.sleep(config.submitDelayMs || 1200);
    submit.scrollIntoView({ block: "center", inline: "center" });
    dispatchMouse(submit, "mouseover");
    dispatchMouse(submit, "mousedown");
    dispatchMouse(submit, "mouseup");
    submit.click();

    renderPanel("已点击提交，正在等待评价结果");
    await waitForSubmitResult();
    await closeSuccessPage();
  }

  window.addEventListener("load", () => {
    scheduleSubmit(300);
  });

  if (document.readyState === "interactive" || document.readyState === "complete") {
    scheduleSubmit(300);
  }

  new MutationObserver(() => {
    closeSuccessPage();
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.enabled && changes.enabled.newValue) {
      scheduleSubmit(200);
    }
  });
})();
