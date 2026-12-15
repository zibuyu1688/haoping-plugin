const reviewTabs = new Map();
const reviewFailures = new Map();

function getTradeId(url) {
  try {
    const parsed = new URL(url);
    return parsed.searchParams.get("tradeId") || parsed.searchParams.get("trade_id") || "";
  } catch (error) {
    const match = String(url).match(/[?&](?:tradeId|trade_id)=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  }
}

async function markProcessed(tradeId) {
  if (!tradeId) return;
  const data = await chrome.storage.local.get({ processedTradeIds: [] });
  const processedTradeIds = Array.isArray(data.processedTradeIds)
    ? data.processedTradeIds
    : [];

  if (!processedTradeIds.includes(tradeId)) {
    processedTradeIds.push(tradeId);
    await chrome.storage.local.set({
      processedTradeIds: processedTradeIds.slice(-1000)
    });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.storage.local.set({
    autoReview: true,
    enabled: false,
    delayMs: 2200,
    submitDelayMs: 1200,
    closeDelayMs: 3000
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "OPEN_REVIEW_TAB") {
    const sourceTabId = sender.tab && sender.tab.id;
    const sourceFrameId = sender.frameId;
    const tradeId = message.tradeId || getTradeId(message.url);

    chrome.tabs.create(
      {
        url: message.url,
        active: true,
        openerTabId: sourceTabId
      },
      (tab) => {
        if (tab && tab.id) {
          reviewTabs.set(tab.id, { sourceTabId, sourceFrameId, tradeId });
        }
        sendResponse({ ok: true, tabId: tab && tab.id });
      }
    );
    return true;
  }

  if (message.type === "REVIEW_DONE") {
    const tabId = sender.tab && sender.tab.id;
    const meta = reviewTabs.get(tabId) || {};
    const tradeId = message.tradeId || meta.tradeId || getTradeId(sender.tab && sender.tab.url);

    (async () => {
      reviewFailures.delete(tradeId);
      await markProcessed(tradeId);

      if (meta.sourceTabId) {
        chrome.tabs.sendMessage(
          meta.sourceTabId,
          {
            type: "REVIEW_DONE",
            tradeId,
            status: message.status || "submitted"
          },
          Number.isInteger(meta.sourceFrameId) ? { frameId: meta.sourceFrameId } : undefined
        ).catch(() => {
          chrome.tabs.sendMessage(meta.sourceTabId, {
            type: "REVIEW_DONE",
            tradeId,
            status: message.status || "submitted"
          }).catch(() => {});
        });
      }

      if (tabId) {
        reviewTabs.delete(tabId);
        chrome.tabs.remove(tabId);
      }

      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === "REVIEW_FAILED") {
    const tabId = sender.tab && sender.tab.id;
    const meta = reviewTabs.get(tabId) || {};
    const tradeId = message.tradeId || meta.tradeId || getTradeId(sender.tab && sender.tab.url);

    (async () => {
      const attempts = (reviewFailures.get(tradeId) || 0) + 1;
      reviewFailures.set(tradeId, attempts);

      if (attempts < 2 && tabId) {
        await chrome.tabs.reload(tabId).catch(() => {});
        sendResponse({ ok: true, action: "retry", attempts });
        return;
      }

      reviewFailures.delete(tradeId);
      await markProcessed(tradeId);

      if (meta.sourceTabId) {
        await chrome.tabs.sendMessage(
          meta.sourceTabId,
          {
            type: "REVIEW_DONE",
            tradeId,
            status: "skipped",
            reason: message.reason || "连续提交失败 2 次"
          },
          Number.isInteger(meta.sourceFrameId) ? { frameId: meta.sourceFrameId } : undefined
        ).catch(() => {});
      }

      if (tabId) {
        reviewTabs.delete(tabId);
        await chrome.tabs.remove(tabId).catch(() => {});
      }

      if (meta.sourceTabId) {
        setTimeout(() => {
          chrome.tabs.reload(meta.sourceTabId).catch(() => {});
        }, 700);
      }

      sendResponse({ ok: true, action: "skipped", attempts });
    })();
    return true;
  }

  sendResponse({ ok: false });
  return false;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  const meta = reviewTabs.get(tabId);
  if (!meta) return;

  reviewTabs.delete(tabId);
  if (meta.sourceTabId) {
    chrome.tabs.sendMessage(
      meta.sourceTabId,
      {
        type: "REVIEW_DONE",
        tradeId: meta.tradeId,
        status: "closed"
      },
      Number.isInteger(meta.sourceFrameId) ? { frameId: meta.sourceFrameId } : undefined
    ).catch(() => {});
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") return;
  if (!tab.url || !tab.url.includes("rate.1688.com/remark/")) return;

  chrome.scripting.executeScript({
    target: { tabId },
    files: ["shared.js", "review-page.js"]
  }).catch(() => {});
});
