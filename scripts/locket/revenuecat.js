// KariScript: Universal RevenueCat Unlocker (AGPL-3.0)
// Clean multi-app mapping engine inspired by duyvinh09, upgraded for RevenueCat SDK v5+ & Locket Gold
// Repo: https://github.com/Karis-tlg/KariScript | Version: 2.1.0
(function () {
  var reqUrl = (typeof $request !== "undefined" && $request && $request.url) ? $request.url : "";
  var isRequest = (typeof $response === "undefined" || $response === null);
  var ARGS = (function () {
    var out = {};
    var raw = (typeof $argument === "string") ? $argument : "";
    if (!raw) return out;
    var parts = raw.split(/[&,]/);
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf("=");
      if (eq !== -1) out[parts[i].slice(0, eq).trim()] = decodeURIComponent(parts[i].slice(eq + 1).trim());
    }
    return out;
  })();

  function scrubRcHeaders(hdrs) {
    var out = {};
    if (!hdrs || typeof hdrs !== "object") return out;
    var sens = { authorization: 1, cookie: 1, "set-cookie": 1, "x-api-key": 1 };
    for (var k in hdrs) {
      if (Object.prototype.hasOwnProperty.call(hdrs, k)) {
        out[k] = sens[k.toLowerCase()] ? "[REDACTED]" : hdrs[k];
      }
    }
    return out;
  }

  function sendRcInspect(phase, status, body, note, hdrs) {
    if (!ARGS.inspect || !/^https?:\/\//i.test(ARGS.inspect)) return;
    if (typeof $httpClient === "undefined" || typeof $httpClient.post !== "function") return;
    try {
      var snippet = typeof body === "string" ? body.slice(0, 4000) : JSON.stringify(body || {}).slice(0, 4000);
      $httpClient.post({
        url: ARGS.inspect,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ts: new Date().toISOString(), source: "revenuecat", phase: phase, method: isRequest ? "REQ" : "RES", url: reqUrl, status: Number(status || 0), headers: scrubRcHeaders(hdrs), body: snippet, note: note || "" }),
        timeout: 3
      }, function () {});
    } catch (e) {}
  }

  //#region 1. Request Phase (built-in ETag/Cache/Nonce Header Strip — replaces deleteHeader.js)
  if (isRequest) {
    var reqHeaders = (typeof $request !== "undefined" && $request && $request.headers)
      ? Object.assign({}, $request.headers)
      : {};
    sendRcInspect("req", 0, "", "rc_req", reqHeaders);
    var stripKeys = [
      "If-None-Match", "if-none-match",
      "If-Modified-Since", "if-modified-since",
      "X-RevenueCat-ETag", "x-revenuecat-etag",
      "X-Nonce", "x-nonce",
      "X-Post-Paywall-Verification-Mode", "x-post-paywall-verification-mode"
    ];
    var modified = false;
    for (var s = 0; s < stripKeys.length; s++) {
      if (stripKeys[s] in reqHeaders) {
        delete reqHeaders[stripKeys[s]];
        modified = true;
      }
    }
    $done(modified ? { headers: reqHeaders } : {});
    return;
  }
  //#endregion

  //#region 2. Shared Helpers & Locket Gold Presets
  var PURCHASED = "2008-10-18T10:10:14Z";
  var EXPIRES = "2038-10-18T10:10:14Z";
  var TXID = "2000001108724193";
  var now = new Date();
  var REQUEST_DATE = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  var REQUEST_DATE_MS = now.getTime();

  var LOCKET_CORE_PRODS = [
    "locket_2400_1y",
    "locket_299_1m",
    "locket_1600_1y",
    "locket_3600_1y",
    "locket_3600_1y_yearly_trial",
    "locket_4800_1y",
    "locket_6000_1y",
    "locket_800_1y",
    "locket_1000_1y_only",
    "locket_1500_1y_only",
    "locket_2000_1y_only",
    "locket_gold_yearly",
    "locket_gold_monthly",
    "locket_099_1m",
    "locket_099_1m_only",
    "locket_199_1m",
    "locket_199_1m_only",
    "locket_299_1m_only",
    "locket_399_1m",
    "locket_399_1m_only",
    "locket_399_1m_yearly_trial",
    "locket_499_1m",
    "locket_499_1m_only",
    "locket_599_1m",
    "locket_599_1m_only",
    "com.locket.gold.premium.yearly"
  ];
  var LOCKET_FILTER_PRODS = [
    "com.locket.Locket.CustomFilters",
    "com.locket.Locket.AILooks",
    "com.locket.Locket.FilterPack_10Photos_400",
    "com.locket.Locket.FilterPack_20Photos_500",
    "com.locket.Locket.FilterPack_10Photo",
    "com.locket.Locket.FilterPack_20Photo"
  ];
  var LOCKET_CORE_ENTS = ["Gold", "gold", "locket_gold", "premium", "pro", "all_access"];
  var LOCKET_FILTER_ENTS = [
    "custom_widget_frames", "camera_theme", "app_icon_picker", "camera_roll",
    "locket_views", "long_captions", "longer_video", "unlimited_friends",
    "priority_support", "profile_badge", "remove_ads", "video", "streak_recovery",
    "camera_filter_sheet", "widget_frame_event", "camera_viewfinder_controls",
    "group_scrapbook", "photobook", "photobooth", "reply_moment_photo",
    "history_activity_reply", "live_photos",
    "custom_filters", "custom_filter", "allows_custom_filters",
    "create_look", "create_looks", "ai_looks", "ai_look", "ai_filters", "ai_filter",
    "looks", "look", "makeover", "appearance", "custom_appearance",
    "generative_filters", "generative_ai", "ai", "gen_ai", "ai_generation",
    "prompts", "prompt_filters", "avatar_generation", "ai_credits", "credits",
    "camera_filters", "camera_filter_custom", "camera_custom_filters", "custom_camera_filters",
    "custom_filter_pack", "filter_generation",
    "effect_pack_10", "effect_pack_20", "filter_pack_10", "filter_pack_20",
    "filters", "filter_pack", "effects", "holiday_effects", "holiday_filters",
    "holiday_moments", "view_holiday_moments", "can_view_holiday_effects",
    "seasonal_effects", "seasonal_frames", "custom_frames", "frames", "widget_frames",
    "view_all_history", "view_history", "past_moments", "camera_filter_holidays",
    "yearbook", "recap", "calendar_rewind", "streak_freeze", "ghost_mode",
    "stealth_views", "music_preview"
  ];
  var LOCKET_ATTRIBUTES = {
    locket_gold_badge:        { value: "true", updated_at_ms: REQUEST_DATE_MS },
    locket_gold_badge_small:  { value: "true", updated_at_ms: REQUEST_DATE_MS },
    locket_gold_badge_text:   { value: "LOCKET GOLD SINCE 2008", updated_at_ms: REQUEST_DATE_MS },
    locket_gold_since:        { value: PURCHASED, updated_at_ms: REQUEST_DATE_MS },
    locket_verified:          { value: "true", updated_at_ms: REQUEST_DATE_MS },
    verified:                 { value: "true", updated_at_ms: REQUEST_DATE_MS },
    badge:                    { value: "verified", updated_at_ms: REQUEST_DATE_MS },
    subscription_entitlement: { value: "locket_gold", updated_at_ms: REQUEST_DATE_MS },
    is_gold:                  { value: "true", updated_at_ms: REQUEST_DATE_MS }
  };

  //#region 3. Multi-App Mapping Table (Add new RC apps in 1 line)
  // Match order: longest / exact pattern against User-Agent or X-Client-Bundle-ID
  var APPS = {
    "Locket": {
      entitlements: LOCKET_CORE_ENTS,
      products: LOCKET_CORE_PRODS,
      extraEntitlements: LOCKET_FILTER_ENTS,
      extraProducts: LOCKET_FILTER_PRODS,
      price: { amount: 399000.0, currency: "VND" },
      attributes: LOCKET_ATTRIBUTES,
      offerings: [
        { identifier: "$rc_annual", platform_product_identifier: "locket_1600_1y" },
        { identifier: "$rc_monthly", platform_product_identifier: "locket_199_1m" }
      ]
    },
    "VSCO":       { entitlements: ["membership"], products: ["VSCO_ANNUAL_PRO"] },
    "Photomator": { entitlements: ["pixelmator_photo_pro_access"], products: ["pixelmator_photo_pro_subscription_v1_pro_offer"] },
    "1Blocker":   { entitlements: ["premium"], products: ["blocker.ios.subscription.yearly"] },
    "Notedrafts": { entitlements: ["pro_entitlement"], products: ["notedrafts_lifetime"] },
    "Currency":   { entitlements: ["plus"], products: ["currency_plus_yearly"] }
  };
  var DEFAULT_APP = { entitlements: ["pro", "premium"], products: ["kariscript.vip.yearly"] };
  //#endregion

  function detectApp() {
    var hdrs = ($request && $request.headers) || {};
    var ua = String(hdrs["User-Agent"] || hdrs["user-agent"] || "");
    var bundle = String(hdrs["X-Client-Bundle-ID"] || hdrs["x-client-bundle-id"] || "");
    var needle = ua + " " + bundle + " " + reqUrl;
    var keys = Object.keys(APPS);
    for (var i = 0; i < keys.length; i++) {
      if (needle.toLowerCase().indexOf(keys[i].toLowerCase()) !== -1) {
        return { name: keys[i], cfg: APPS[keys[i]] };
      }
    }
    return { name: "Default", cfg: DEFAULT_APP };
  }

  function buildResponseHeaders(rawHeaders) {
    var h = rawHeaders ? Object.assign({}, rawHeaders) : {};
    h["Content-Type"] = "application/json; charset=utf-8";
    h["Cache-Control"] = "no-store, no-cache, must-revalidate";
    h["Pragma"] = "no-cache";
    delete h["ETag"]; delete h["etag"];
    delete h["Last-Modified"]; delete h["last-modified"];
    delete h["X-RevenueCat-ETag"]; delete h["x-revenuecat-etag"];
    delete h["X-RevenueCat-Signature"]; delete h["x-revenuecat-signature"];
    delete h["X-Signature"]; delete h["x-signature"];
    delete h["X-RevenueCat-Request-Time"]; delete h["x-revenuecat-request-time"];
    delete h["X-RevenueCat-Nonce"]; delete h["x-revenuecat-nonce"];
    delete h["If-None-Match"]; delete h["if-none-match"];
    delete h["Content-Length"]; delete h["content-length"];
    delete h["Content-Encoding"]; delete h["content-encoding"];
    delete h["Transfer-Encoding"]; delete h["transfer-encoding"];
    return h;
  }

  function makeSub(pid, price) {
    var sub = {
      auto_resume_date: null,
      billing_issues_detected_at: null,
      display_name: pid,
      expires_date: EXPIRES,
      grace_period_expires_date: null,
      is_sandbox: false,
      management_url: "https://apps.apple.com/account/subscriptions",
      original_purchase_date: PURCHASED,
      ownership_type: "PURCHASED",
      period_type: "normal",
      product_identifier: pid,
      purchase_date: PURCHASED,
      refunded_at: null,
      store: "app_store",
      store_transaction_id: TXID,
      unsubscribe_detected_at: null
    };
    if (price) sub.price = price;
    return sub;
  }

  function makeEnt(pid) {
    return {
      expires_date: EXPIRES,
      grace_period_expires_date: null,
      original_purchase_date: PURCHASED,
      ownership_type: "PURCHASED",
      product_identifier: pid,
      purchase_date: PURCHASED,
      store: "app_store",
      store_transaction_id: TXID
    };
  }
  //#endregion

  //#region 4. Endpoint Handlers
  var detected = detectApp();
  var cfg = detected.cfg;
  var origResHdrs = ($response && $response.headers) || {};
  var origStatus = ($response && ($response.status || $response.statusCode)) || 200;
  var resHeaders = buildResponseHeaders(origResHdrs);

  // 4.1 RevenueCat SDK v5+ product_entitlement_mapping
  if (reqUrl.indexOf("product_entitlement_mapping") !== -1) {
    var allEnts = (cfg.entitlements || []).concat(cfg.extraEntitlements || []);
    var allPids = (cfg.products || []).concat(cfg.extraProducts || []);
    var mapping = {};
    for (var m = 0; m < allPids.length; m++) {
      mapping[allPids[m]] = { product_identifier: allPids[m], entitlements: allEnts };
    }
    var mapBody = JSON.stringify({ product_entitlement_mapping: mapping });
    sendRcInspect("res", origStatus, mapBody, detected.name + ":mapping", origResHdrs);
    $done({ headers: resHeaders, body: mapBody });
    return;
  }

  // 4.2 Offerings fallback
  if (reqUrl.indexOf("/offerings") !== -1) {
    var rawOff = ($response && $response.body) || "";
    try {
      var offObj = JSON.parse(rawOff);
      if (offObj && Array.isArray(offObj.offerings) && offObj.offerings.length > 0) {
        sendRcInspect("res", origStatus, rawOff, detected.name + ":offerings_real", origResHdrs);
        $done({});
        return;
      }
    } catch (e) {}
    var offBody = JSON.stringify({
      current_offering_id: "default",
      offerings: [{
        description: "Default Offering",
        identifier: "default",
        packages: cfg.offerings || [{ identifier: "$rc_annual", platform_product_identifier: (cfg.products && cfg.products[0]) || "vip.yearly" }]
      }]
    });
    sendRcInspect("res", origStatus, offBody, detected.name + ":offerings_fallback", origResHdrs);
    $done({ headers: resHeaders, body: offBody });
    return;
  }

  // 4.3 Subscribers & Receipts
  var rawBody = ($response && $response.body) || "";
  var obj = null;
  try {
    var cleaned = typeof rawBody === "string" ? rawBody.replace(/^\s*while\s*\([^)]*\)\s*;?\s*/, "") : "";
    obj = JSON.parse(cleaned);
  } catch (e) {
    $done({});
    return;
  }

  if (!obj || typeof obj !== "object" || Array.isArray(obj) || !obj.subscriber) {
    sendRcInspect("res", origStatus, rawBody, detected.name + ":non_subscriber", origResHdrs);
    $done({});
    return;
  }

  obj.request_date = REQUEST_DATE;
  obj.request_date_ms = REQUEST_DATE_MS;
  obj.subscriber.management_url = obj.subscriber.management_url || "https://apps.apple.com/account/subscriptions";
  obj.subscriber.first_seen = obj.subscriber.first_seen || PURCHASED;
  obj.subscriber.last_seen = REQUEST_DATE;
  obj.subscriber.original_app_user_id = obj.subscriber.original_app_user_id || ("$RCAnonymousID:karis" + TXID.substring(0, 8));
  obj.subscriber.request_date = REQUEST_DATE;
  obj.subscriber.request_date_ms = REQUEST_DATE_MS;
  obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
  obj.subscriber.entitlements = obj.subscriber.entitlements || {};
  obj.subscriber.non_subscriptions = obj.subscriber.non_subscriptions || {};

  // Clean expired entitlements so they don't shadow active access
  for (var ek in obj.subscriber.entitlements) {
    if (Object.prototype.hasOwnProperty.call(obj.subscriber.entitlements, ek)) {
      var exp = obj.subscriber.entitlements[ek] && obj.subscriber.entitlements[ek].expires_date;
      if (exp && exp !== EXPIRES) {
        try {
          if (new Date(exp).getTime() < REQUEST_DATE_MS) {
            delete obj.subscriber.entitlements[ek];
          }
        } catch (e) {}
      }
    }
  }

  var primaryPid = (cfg.products && cfg.products[0]) || "vip.yearly";
  for (var i = 0; i < (cfg.products || []).length; i++) {
    obj.subscriber.subscriptions[cfg.products[i]] = makeSub(cfg.products[i], cfg.price);
  }
  for (var c = 0; c < (cfg.entitlements || []).length; c++) {
    obj.subscriber.entitlements[cfg.entitlements[c]] = makeEnt(primaryPid);
  }
  for (var ep = 0; ep < (cfg.extraProducts || []).length; ep++) {
    obj.subscriber.subscriptions[cfg.extraProducts[ep]] = makeSub(cfg.extraProducts[ep], cfg.price);
  }
  var extraPid = (cfg.extraProducts && cfg.extraProducts[0]) || primaryPid;
  for (var ee = 0; ee < (cfg.extraEntitlements || []).length; ee++) {
    obj.subscriber.entitlements[cfg.extraEntitlements[ee]] = makeEnt(extraPid);
  }
  if (cfg.attributes) {
    obj.subscriber.subscriber_attributes = Object.assign({}, obj.subscriber.subscriber_attributes || {}, cfg.attributes);
  }

  var rcBodyOut = JSON.stringify(obj);
  sendRcInspect("res", origStatus, rcBodyOut, detected.name, origResHdrs);
  $done({ headers: resHeaders, body: rcBodyOut });
  //#endregion
})();
