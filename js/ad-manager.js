/**
 * ad-manager.js
 *
 * 统一广告加载器：读取 js/ad-config.json，按 mode 加载 Google AdSense（adsbygoogle）
 * 或 Google Ad Manager / ADX（Google Publisher Tag, GPT）。
 *
 * 用法：在页面 </body> 前引入 <script src="/js/ad-manager.js"></script>
 * 广告库脚本由本文件按需动态加载，无需再在页面手动写 adsbygoogle.js / gpt.js。
 */
(function () {
  "use strict";

  var CONFIG_URL = "/js/ad-config.json";
  var VERSION = "1.0.0";

  var MODE_ADSENSE = "adsense";
  var MODE_ADX = "adx";

  /* ------------------------------------------------------------------ *
   * 基础工具
   * ------------------------------------------------------------------ */
  function log() {
    if (window.console && window.console.log) {
      console.log.apply(console, ["[ad-manager]", VERSION].concat(Array.prototype.slice.call(arguments)));
    }
  }
  function warn() {
    if (window.console && window.console.warn) {
      console.warn.apply(console, ["[ad-manager]", VERSION].concat(Array.prototype.slice.call(arguments)));
    }
  }

  function loadScript(src, async, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.async = async !== false;
    if (cb) {
      s.onload = cb;
      s.onerror = function () {
        warn("加载广告库失败:", src);
      };
    }
    (document.head || document.documentElement).appendChild(s);
    return s;
  }

  function getCurrentPageType(config) {
    var body = document.body || {};
    var cls = (body.className || "").toLowerCase();

    if (/\bhome\b/.test(cls) || /\bblog\b/.test(cls)) {
      return "home";
    }
    if (cls.indexOf("single-post") >= 0 || cls.indexOf("post-template-default") >= 0) {
      return "single";
    }
    if (
      cls.indexOf("archive") >= 0 ||
      cls.indexOf("category") >= 0 ||
      cls.indexOf("tag") >= 0 ||
      cls.indexOf("author") >= 0 ||
      cls.indexOf("search") >= 0
    ) {
      return "archive";
    }
    return "default";
  }

  function getPageEntries(config, pageType) {
    var pages = (config && config.pages) || {};
    if (Object.prototype.hasOwnProperty.call(pages, pageType) && pages[pageType].length) {
      return pages[pageType];
    }
    return pages["default"] || [];
  }

  function isEnabled(item) {
    // 全局开关优先
    return item && item.enabled !== 0 && item.enabled !== false;
  }

  /* ------------------------------------------------------------------ *
   * 按 selector / listPosition / categoryPosition 定位容器
   * ------------------------------------------------------------------ */
  function resolveContainer(entry, mode) {
    if (!entry || !entry.selector) {
      return null;
    }
    var els = document.querySelectorAll(entry.selector);
    if (!els.length) {
      return null;
    }

    // 列表第 N 项（listPosition / categoryPosition）
    var listPos =
      typeof entry.listPosition === "number"
        ? entry.listPosition
        : typeof entry.categoryPosition === "number"
        ? entry.categoryPosition
        : -1;

    if (listPos >= 0) {
      var el = els[listPos] || els[els.length - 1];
      return el || null;
    }

    // 默认取第一个匹配元素
    return els[0];
  }

  function makeContainerId(entry, idx) {
    return (
      "ad-" +
      (entry.id ? entry.id.replace(/[^a-zA-Z0-9_-]/g, "-") : "unit") +
      "-" +
      idx
    );
  }

  /* ------------------------------------------------------------------ *
   * AdSense 实现
   * ------------------------------------------------------------------ */
  function loadAdSense(config) {
    var adsense = (config.global && config.global.adsense) || {};
    var client = adsense.client || "";
    if (!client) {
      warn("缺少 global.adsense.client，跳过 AdSense。");
      return;
    }

    loadScript(
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
        encodeURIComponent(client),
      true,
      function () {
        injectAdSenseUnits(config, client);
      }
    );
  }

  function injectAdSenseUnits(config, client) {
    var pageType = getCurrentPageType(config);
    var entries = getPageEntries(config, pageType);
    var counts = {};

    entries.forEach(function (entry, idx) {
      if (!isEnabled(entry)) {
        return;
      }
      if (entry.type && entry.type !== MODE_ADSENSE) {
        return; // 非 adsense 单元交给对应加载器
      }
      var anchor = resolveContainer(entry, MODE_ADSENSE);
      if (!anchor) {
        warn("未找到 selector:", entry.selector);
        return;
      }

      var id = makeContainerId(entry, idx);
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.setAttribute("data-ad-client", client);
      if (entry.slot) {
        ins.setAttribute("data-ad-slot", entry.slot);
      }
      if (entry.format) {
        ins.setAttribute("data-ad-format", entry.format);
      }
      if (entry.fullWidth || entry.fullWidthResp) {
        ins.setAttribute("data-full-width-responsive", "true");
      }
      if (entry.layout) {
        ins.setAttribute("data-ad-layout", entry.layout);
      }
      if (entry.layoutKey) {
        ins.setAttribute("data-ad-layout-key", entry.layoutKey);
      }
      if (entry.style) {
        ins.setAttribute("style", entry.style);
      }

      // 放置位置：position 支持 beforebegin / afterbegin / beforeend / afterend
      var position = entry.position || "beforebegin";
      if (position === "afterbegin") {
        anchor.insertBefore(ins, anchor.firstChild);
      } else if (position === "beforeend") {
        anchor.appendChild(ins);
      } else if (position === "afterend") {
        anchor.parentNode.insertBefore(ins, anchor.nextSibling);
      } else {
        anchor.parentNode.insertBefore(ins, anchor);
      }

      if (window.adsbygoogle) {
        try {
          window.adsbygoogle.push({});
        } catch (e) {
          warn("AdSense push 失败:", e);
        }
      }
      counts[id] = true;
    });

    if (Object.keys(counts).length) {
      log("AdSense 单元已注入:", Object.keys(counts).length, "个");
    }
  }

  /* ------------------------------------------------------------------ *
   * ADX / GPT 实现
   * ------------------------------------------------------------------ */
  function loadAdX(config) {
    var adx = (config.global && config.global.adx) || {};
    var networkCode = adx.networkCode || "";
    if (!networkCode) {
      warn("缺少 global.adx.networkCode，跳过 ADX。");
      return;
    }
    if (!window.googletag) {
      var gads = document.createElement("script");
      gads.async = true;
      gads.src = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
      (document.head || document.documentElement).appendChild(gads);
    }

    attachAdXOnce(config, networkCode);
  }

  function attachAdXOnce(config, networkCode) {
    if (window.__adManagerGptReady) {
      return;
    }
    window.googletag = window.googletag || {};
    window.googletag.cmd = window.googletag.cmd || [];
    window.googletag.cmd.push(function () {
      defineAdXSlots(config, networkCode);
      window.googletag.pubads().enableSingleRequest();
      window.googletag.enableServices();
      window.__adManagerGptReady = true;
    });
  }

  function defineAdXSlots(config, networkCode) {
    var pageType = getCurrentPageType(config);
    var entries = getPageEntries(config, pageType);

    // interstitial（插屏）
    var interstitial = config.interstitial || {};
    if (isEnabled(interstitial) && interstitial.adUnit) {
      window.googletag.pubads().defineOutOfPageSlot(interstitial.adUnit, window.googletag.enums.OutOfPageFormat.INTERSTITIAL).addService(
        window.googletag.pubads()
      );
    }

    // anchor（锚定/贴底）
    var anchorCfg = config.anchor || {};
    if (isEnabled(anchorCfg) && anchorCfg.adUnit) {
      var anchorFormat =
        anchorCfg.position === "top"
          ? window.googletag.enums.OutOfPageFormat.TOP_ANCHOR
          : window.googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR;
      window.googletag.pubads().defineOutOfPageSlot(anchorCfg.adUnit, anchorFormat).addService(window.googletag.pubads());
    }

    entries.forEach(function (entry, idx) {
      if (!isEnabled(entry)) {
        return;
      }
      if (entry.type && entry.type !== MODE_ADX) {
        return;
      }
      if (!entry.adUnit) {
        warn("ADX 单元缺少 adUnit，跳过。");
        return;
      }
      var anchor = resolveContainer(entry, MODE_ADX);
      if (!anchor) {
        warn("未找到 selector:", entry.selector);
        return;
      }

      var id = makeContainerId(entry, idx);
      var div = document.createElement("div");
      div.id = id;

      var sizes = entry.sizes && entry.sizes.length ? entry.sizes : [[300, 250]];
      var mapping = window.googletag
        .sizeMapping()
        .addSize([0, 0], sizes)
        .build();
      var slot = window.googletag.defineSlot(entry.adUnit, sizes, div.id).defineSizeMapping(mapping).addService(
        window.googletag.pubads()
      );

      var position = entry.position || "beforebegin";
      if (position === "afterbegin") {
        anchor.insertBefore(div, anchor.firstChild);
      } else if (position === "beforeend") {
        anchor.appendChild(div);
      } else if (position === "afterend") {
        anchor.parentNode.insertBefore(div, anchor.nextSibling);
      } else {
        anchor.parentNode.insertBefore(div, anchor);
      }

      window.googletag.display(div.id);
    });

    log("ADX 单元已定义。");
  }

  /* ------------------------------------------------------------------ *
   * 入口
   * ------------------------------------------------------------------ */
  function fetchConfig() {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", CONFIG_URL, true);
    xhr.timeout = 5000;
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) {
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var config = JSON.parse(xhr.responseText);
          boot(config);
        } catch (e) {
          warn("ad-config.json 解析失败:", e);
        }
      } else {
        warn("加载 ad-config.json 失败，状态码:", xhr.status);
      }
    };
    xhr.onerror = function () {
      warn("请求 ad-config.json 出错。");
    };
    xhr.send(null);
  }

  /* ------------------------------------------------------------------ *
   * Google Analytics / gtag 实现
   * ------------------------------------------------------------------ */
  function loadAnalytics(config) {
    var gaId =
      (config.analytics && config.analytics.gaId) ||
      (config.global && config.global.gaId) ||
      "";
    var analyticsCfg = config.analytics || {};
    if (analyticsCfg.enabled === 0 || analyticsCfg.enabled === false) {
      log("Google Analytics 已关闭。");
      return;
    }
    if (!gaId) {
      log("未配置 gaId，跳过 Google Analytics。");
      return;
    }

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", gaId);

    // 加载 gtag.js 库
    loadScript(
      "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId),
      true,
      function () {
        log("Google Analytics (gtag) 已加载:", gaId);
      }
    );
  }

  function boot(config) {
    var g = config.global || {};

    // 数据统计（GA）独立于广告开关：只要配置了 gaId 就加载
    loadAnalytics(config);

    if (g.adEnabled === 0 || g.adEnabled === false) {
      log("广告已全局关闭。");
      return;
    }

    var mode = config.mode || MODE_ADSENSE;

    if (mode === MODE_ADX) {
      loadAdX(config);
    } else {
      loadAdSense(config);
    }
  }

  // DOM ready（脚本放在 </body> 前时 DOM 基本可用，double-check）
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fetchConfig);
  } else {
    fetchConfig();
  }
})();
