(function () {
  const phrases = [
    "非常感谢您的信任与购买，愿您如“春风得意马蹄疾”，生意一路顺畅，日日都有新收获。",
    "感谢老板选择本店，愿您“长风破浪会有时”，经营越来越稳，财源越来越广。",
    "真心感谢您的惠顾，祝您“更上一层楼”，订单不断，人气长旺，买卖顺心。",
    "感谢您把这次订单交给我们，愿您“海阔凭鱼跃”，市场越做越开阔。",
    "感谢您的认可与支持，愿您“春华秋实”，每一分努力都换来丰厚回报。",
    "非常感谢您的下单采购，祝您“花开富贵”，生意红火，财喜常临。",
    "感谢您带来的这次愉快交易，愿您“行稳致远”，事业长久兴隆。",
    "感谢您的信赖，愿您“鹏程万里”，客户不断，生意版图越来越宽。",
    "感谢老板关照本店，祝您“百尺竿头更进一步”，业绩日日有进。",
    "感谢您的采购支持，愿您“好风凭借力”，财路顺畅，利润节节高。",
    "感谢您选择与我们交易，祝您“水到渠成”，好单自然来，生意自然旺。",
    "感谢您的订单，愿您“积跬步以至千里”，事业越积越厚，买卖越做越兴。",
    "非常感谢您的支持，祝您“和气致祥”，经营顺心，万事顺意。",
    "感谢您光临采购，愿您“柳暗花明又一村”，商机常来，财运常在。",
    "感谢您的信任下单，祝您“前程似锦”，买卖兴隆，日日见喜。",
    "感谢老板支持本店，愿您“日出江花红胜火”，生意红红火火。",
    "感谢您的愉快购买，祝您“会当凌绝顶”，事业再攀新高。",
    "感谢您的认可，愿您“桃李不言，下自成蹊”，口碑越来越好，客户越来越多。",
    "感谢您对本店的信任，祝您“青云直上”，订单满满，事业兴旺。",
    "感谢您的采购，愿您“轻舟已过万重山”，经营少阻碍，财路更通达。",
    "感谢您一路支持，祝您“云程发轫”，新程顺利，收益稳增。",
    "感谢您的信任交易，愿您“芝麻开花节节高”，生意一年更比一年好。",
    "感谢老板惠顾，祝您开门见喜，愿“东风送暖”把客源与财气都送到。",
    "感谢您的购买，愿您“日日新，又日新”，每天都有好订单和好心情。",
    "感谢您的大力支持，祝您“乘风好去”，事业顺风，财富常来。",
    "感谢您的选择，愿您“门庭若市”，客户盈门，生意长旺。",
    "感谢您愉快下单，祝您“满园春色”，经营热闹，财运满满。",
    "感谢老板信任，愿您“鸿运当头”，好事连连，买卖红火。",
    "感谢您的采购认可，祝您“金玉满堂”，财富和口碑一同增长。",
    "感谢您支持小店，愿您“家和万事兴”，事业顺、生活顺、生意更顺。",
    "感谢您选择本店交易，祝您“厚积薄发”，生意越做越有底气。",
    "感谢您的光顾，愿您“岁岁平安，年年有余”，经营稳定，收益有余。",
    "感谢您放心购买，祝您“锦上添花”，事业发达，生意更精彩。",
    "感谢老板关照支持，愿您“福至心灵”，经营有方，财路宽广。",
    "感谢您的信赖采购，祝您“人勤春早”，好机会常常先一步到来。",
    "感谢您的每一次选择，愿您“财源茂盛达三江”，生意旺盛，财富充足。",
    "感谢您带来愉快交易，祝您“生意兴隆通四海”，市场越来越广。",
    "感谢您的支持厚爱，愿您“千帆竞发”，事业蓬勃，未来可期。",
    "感谢老板采购，祝您“客似云来”，客户盈门，买卖兴旺。",
    "感谢您的信任与支持，愿您“步步登高”，财富日日增，事业步步稳。",
    "感谢您的订单支持，祝您“天道酬勤”，辛苦经营都有好回报。",
    "感谢您选择本店，愿您“源头活水来”，订单源源不断，生意长红。",
    "感谢您的满意交易，祝您“商机满庭芳”，事业长久，财气常在。",
    "感谢老板愉快交易，愿您“一帆风顺”，生意一路高升。",
    "感谢您的采购惠顾，祝您“春风送喜”，店铺兴隆，财源兴旺。",
    "感谢您的支持认可，愿您“风生水起”，买卖顺畅，财富满仓。",
    "感谢您信任我们，祝您“欣欣向荣”，经营越来越好，生意越来越旺。",
    "感谢您的合作下单，愿您“晴日暖风生麦气”，事业顺利，财源常来。",
    "感谢老板支持本次交易，祝您“红日初升，其道大光”，生意兴旺发达。",
    "感谢您的惠顾与信任，愿您“万里鹏程”，财源广进，生意长红。",
    "感谢您对本店的支持，愿您“春风得意”，每一次经营都顺心如意。",
    "感谢老板信任下单，祝您“长风破浪”，事业越做越稳，前景越来越亮。",
    "感谢您的采购，愿您“欲穷千里目，更上一层楼”，财运和人气都更旺。",
    "感谢您的选择，祝您“好风凭借力，送我上青云”，生意扶摇直上。",
    "感谢您带来的愉快交易，愿您“海阔凭鱼跃，天高任鸟飞”，市场越做越宽。",
    "感谢您的支持，祝您“功不唐捐”，每一份用心经营都有好收成。",
    "感谢老板惠顾，愿您“百尺竿头”，业绩再进一步，财路再开一程。",
    "感谢您的信赖，祝您“千里之行，始于足下”，日日都有新进展。",
    "感谢您的订单，愿您“积土成山，风雨兴焉”，生意越积越兴旺。",
    "感谢您选择与本店交易，祝您“行稳致远”，生意长长久久。",
    "感谢您的购买，愿您如“芝麻开花”，日子节节高，订单节节多。",
    "感谢老板支持，祝您“桃李春风”，客户满堂，口碑长盛。",
    "感谢您的认可，愿您“云程发轫”，事业开局顺、后劲足。",
    "感谢您的信任，祝您“鹏程万里”，生意版图越来越大。",
    "感谢您本次采购，愿您“花开富贵”，财喜双临，买卖顺遂。",
    "感谢老板关照，祝您“福星高照”，经营灵活，财路宽广。",
    "感谢您的支持，愿您“柳暗花明又一村”，好机会不断出现。",
    "感谢您选择本店，祝您“会当凌绝顶，一览众山小”，业绩再攀新高。",
    "感谢您愉快下单，愿您“春种一粒粟，秋收万颗子”，收获满满。",
    "感谢您的惠顾，祝您“满园春色关不住”，生意热闹又兴旺。",
    "感谢老板支持，愿您“东风夜放花千树”，订单、客源、财气都来到。",
    "感谢您的选择，祝您“锦上添花”，好生意越来越精彩。",
    "感谢您的信任，愿您“和气致祥”，买卖顺心，人气长旺。",
    "感谢您采购支持，祝您“苟日新，日日新，又日新”，生意每天都有新气象。",
    "感谢您的认可，愿您“乘风好去，长空万里”，事业发展顺风顺水。",
    "感谢老板惠顾，祝您“门庭若市”，客户越来越多，生意越来越旺。",
    "感谢您的支持，愿您“财源茂盛达三江”，经营一路红火。",
    "感谢您的订单，祝您“生意兴隆通四海”，买卖越做越广。",
    "感谢您的信赖，愿您“家和万事兴”，事业顺、生活也顺。",
    "感谢您带来愉快交易，祝您“心有锦缎”，经营有章法，生意有光彩。",
    "感谢您的购买，愿您“岁岁平安，年年有余”，生意安稳有余。",
    "感谢老板支持，祝您“金玉满堂”，财富与好口碑一起增长。",
    "感谢您的惠顾，愿您“春华秋实”，努力都有丰厚回报。",
    "感谢您的认可，祝您“前程似锦”，经营一路明朗。",
    "感谢您信任下单，愿您“青云直上”，事业步步登高。",
    "感谢老板采购，祝您“人勤春来早”，好机会总能先一步到来。",
    "感谢您选择本店交易，愿您“厚积薄发”，生意越做越有底气。",
    "感谢您的支持，祝您“水到渠成”，订单自然来，生意自然旺。",
    "感谢您的选择，愿您“风生水起”，买卖热闹，财气充盈。",
    "感谢老板信赖，祝您“鸿运当头”，好事连连，利润常增。",
    "感谢您采购本店商品，愿您“经营有道”，客户常来，口碑常新。",
    "感谢您的耐心与信任，祝您“诸事顺遂”，每一笔生意都平稳圆满。",
    "感谢您把订单交给我们，愿您“稳中求进”，生意稳中有喜，越做越好。",
    "感谢老板的支持，祝您“今日有佳音，明日有新喜”，好单不断。",
    "感谢您的真诚交易，愿您“贵人相助，东风相随”，事业越来越旺。",
    "感谢您的认可，祝您“货卖四方，客来八方”，财气汇聚一堂。",
    "感谢您选择我们，愿这次交易如“春雨润物”，给您的生意添一分顺利。",
    "感谢老板照顾小店，祝您“经营从容，收获丰盈”，日子越过越好。",
    "感谢您的下单，愿您“眼前有路，心中有光”，生意有奔头，财富有来头。",
    "感谢您的支持，祝您“日日是好日”，开开心心做生意，踏踏实实收成果。"
  ];

  const defaults = {
    autoReview: true,
    enabled: false,
    delayMs: 2200,
    submitDelayMs: 1200,
    closeDelayMs: 3000,
    processedTradeIds: [],
    phraseCursor: 0,
    phraseRoundUsed: []
  };

  let contextReloadScheduled = false;

  function isContextInvalidated(error) {
    return /Extension context invalidated/i.test(String(error && (error.message || error)));
  }

  function reloadForValidContext() {
    if (contextReloadScheduled || !/^https?:$/.test(location.protocol)) return;
    contextReloadScheduled = true;
    setTimeout(() => location.reload(), 500);
  }

  function extensionCall(executor) {
    return new Promise((resolve, reject) => {
      try {
        executor(resolve, reject);
      } catch (error) {
        reject(error);
      }
    }).catch((error) => {
      if (isContextInvalidated(error)) reloadForValidContext();
      throw error;
    });
  }

  function getStorage(keys) {
    return extensionCall((resolve) => chrome.storage.local.get(keys, resolve));
  }

  function setStorage(value) {
    return extensionCall((resolve) => chrome.storage.local.set(value, resolve));
  }

  function sendMessage(message) {
    return extensionCall((resolve) => {
      chrome.runtime.sendMessage(message, (response) => resolve(response));
    });
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function getTradeId(url) {
    try {
      const parsed = new URL(url, location.href);
      return (
        parsed.searchParams.get("tradeId") ||
        parsed.searchParams.get("trade_id") ||
        parsed.searchParams.get("order_id") ||
        ""
      );
    } catch (error) {
      const match = String(url).match(/[?&](?:tradeId|trade_id|order_id)=([^&]+)/);
      return match ? decodeURIComponent(match[1]) : "";
    }
  }

  async function getConfig() {
    const current = await getStorage(defaults);
    return Object.assign({}, defaults, current);
  }

  async function markTradeProcessed(tradeId) {
    if (!tradeId) return;
    const { processedTradeIds = [] } = await getStorage({ processedTradeIds: [] });
    if (!processedTradeIds.includes(tradeId)) {
      processedTradeIds.push(tradeId);
      await setStorage({ processedTradeIds: processedTradeIds.slice(-1000) });
    }
  }

  async function nextPhrase() {
    const data = await getStorage({ phraseCursor: 0, phraseRoundUsed: [] });
    let used = Array.isArray(data.phraseRoundUsed) ? data.phraseRoundUsed : [];
    let cursor = Number.isInteger(data.phraseCursor) ? data.phraseCursor : 0;

    if (used.length >= phrases.length) {
      used = [];
      cursor = 0;
    }

    let index = cursor % phrases.length;
    let guard = 0;
    while (used.includes(index) && guard < phrases.length) {
      index = (index + 1) % phrases.length;
      guard += 1;
    }

    used.push(index);
    await setStorage({
      phraseCursor: (index + 1) % phrases.length,
      phraseRoundUsed: used
    });

    return phrases[index];
  }

  window.Haoping = {
    defaults,
    phrases,
    getStorage,
    setStorage,
    sendMessage,
    sleep,
    isContextInvalidated,
    reloadForValidContext,
    getTradeId,
    getConfig,
    markTradeProcessed,
    nextPhrase
  };
})();
