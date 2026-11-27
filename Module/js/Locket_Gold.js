// KariScript: Locket Gold RevenueCat Unlocker (AGPL-3.0)
// Adapted from upstream NguyenNgocAnhTu (z3rokaze) - https://github.com/Karis-tlg/KariScript
(function () {
  var reqUrl = (typeof $request !== "undefined" && $request && $request.url) ? $request.url : "";
  var isRequest = (typeof $response === "undefined" || $response === null);

  if (isRequest) {
    var reqHeaders = (typeof $request !== "undefined" && $request && $request.headers)
      ? Object.assign({}, $request.headers)
      : {};
    var stripKeys = [
      "If-None-Match", "if-none-match",
      "If-Modified-Since", "if-modified-since",
      "X-RevenueCat-ETag", "x-revenuecat-etag"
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

  function buildResponseHeaders(rawHeaders) {
    var h = rawHeaders ? Object.assign({}, rawHeaders) : {};
    h["Content-Type"] = "application/json; charset=utf-8";
    h["Cache-Control"] = "no-store, no-cache, must-revalidate";
    h["Pragma"] = "no-cache";
    delete h["ETag"];
    delete h["etag"];
    delete h["X-RevenueCat-ETag"];
    delete h["x-revenuecat-etag"];
    delete h["If-None-Match"];
    delete h["if-none-match"];
    delete h["Content-Length"];
    delete h["content-length"];
    delete h["Content-Encoding"];
    delete h["content-encoding"];
    delete h["Transfer-Encoding"];
    delete h["transfer-encoding"];
    return h;
  }

  var locketProds = [
    "locket_1600_1y",
    "locket_3600_1y",
    "locket_gold_yearly",
    "locket_gold_monthly",
    "locket_199_1m",
    "com.locket.gold.premium.yearly"
  ];
  var filterProds = [
    "com.locket.Locket.CustomFilters",
    "com.locket.Locket.AILooks",
    "com.locket.Locket.FilterPack_10Photos_400",
    "com.locket.Locket.FilterPack_20Photos_500",
    "com.locket.Locket.FilterPack_10Photo",
    "com.locket.Locket.FilterPack_20Photo"
  ];
  var coreEnts = ["Gold", "gold", "locket_gold", "premium", "pro", "all_access"];
  var filterEnts = [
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

  // Handle product_entitlement_mapping endpoint (RevenueCat SDK v5+)
  if (reqUrl.indexOf("product_entitlement_mapping") !== -1) {
    var allEnts = coreEnts.concat(filterEnts);
    var mapping = {};
    var allPids = locketProds.concat(filterProds);
    for (var m = 0; m < allPids.length; m++) {
      mapping[allPids[m]] = { product_identifier: allPids[m], entitlements: allEnts };
    }
    $done({
      headers: buildResponseHeaders($response && $response.headers),
      body: JSON.stringify({ product_entitlement_mapping: mapping })
    });
    return;
  }

  // Handle offerings endpoint if empty/needed
  if (reqUrl.indexOf("/offerings") !== -1) {
    var rawOff = ($response && $response.body) || "";
    try {
      var offObj = JSON.parse(rawOff);
      if (offObj && Array.isArray(offObj.offerings) && offObj.offerings.length > 0) {
        $done({});
        return;
      }
    } catch (e) {}
    $done({
      headers: buildResponseHeaders($response && $response.headers),
      body: JSON.stringify({
        current_offering_id: "default",
        offerings: [{
          description: "Default Offering",
          identifier: "default",
          packages: [
            { identifier: "$rc_annual", platform_product_identifier: "locket_1600_1y" },
            { identifier: "$rc_monthly", platform_product_identifier: "locket_199_1m" }
          ]
        }]
      })
    });
    return;
  }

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
    $done({});
    return;
  }

  var PURCHASED = "2005-07-18T10:10:14Z";
  var EXPIRES = "2099-12-31T23:59:59Z";
  var TXID = "2000001108724193";
  var now = new Date();
  var REQUEST_DATE = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  var REQUEST_DATE_MS = now.getTime();

  obj.subscriber.management_url = obj.subscriber.management_url || "https://apps.apple.com/account/subscriptions";
  obj.subscriber.first_seen = obj.subscriber.first_seen || PURCHASED;
  obj.subscriber.original_app_user_id = obj.subscriber.original_app_user_id || ("$RCAnonymousID:karis" + TXID.substring(0, 8));
  obj.subscriber.request_date = REQUEST_DATE;
  obj.subscriber.request_date_ms = REQUEST_DATE_MS;
  obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
  obj.subscriber.entitlements = obj.subscriber.entitlements || {};
  obj.subscriber.non_subscriptions = obj.subscriber.non_subscriptions || {};

  // Clean expired entitlements to prevent conflicts
  for (var k in obj.subscriber.entitlements) {
    if (Object.prototype.hasOwnProperty.call(obj.subscriber.entitlements, k)) {
      var exp = obj.subscriber.entitlements[k] && obj.subscriber.entitlements[k].expires_date;
      if (exp && exp !== EXPIRES) {
        try {
          if (new Date(exp).getTime() < now.getTime()) {
            delete obj.subscriber.entitlements[k];
          }
        } catch (e) {}
      }
    }
  }

  var locketSub = {
    auto_resume_date: null,
    billing_issues_detected_at: null,
    display_name: "locket_1600_1y",
    expires_date: EXPIRES,
    grace_period_expires_date: null,
    is_sandbox: false,
    management_url: "https://apps.apple.com/account/subscriptions",
    original_purchase_date: PURCHASED,
    ownership_type: "PURCHASED",
    period_type: "normal",
    price: { amount: 399000.0, currency: "VND" },
    purchase_date: PURCHASED,
    refunded_at: null,
    store: "app_store",
    store_transaction_id: TXID,
    unsubscribe_detected_at: null
  };

  var locketEnt = {
    expires_date: EXPIRES,
    grace_period_expires_date: null,
    original_purchase_date: PURCHASED,
    ownership_type: "PURCHASED",
    product_identifier: "locket_1600_1y",
    product_plan_identifier: "locket_1600_1y",
    purchase_date: PURCHASED,
    store: "app_store",
    store_transaction_id: TXID
  };

  for (var i = 0; i < locketProds.length; i++) {
    var pid = locketProds[i];
    obj.subscriber.subscriptions[pid] = Object.assign({}, locketSub, {
      display_name: pid,
      product_identifier: pid,
      product_plan_identifier: pid
    });
  }

  for (var c = 0; c < coreEnts.length; c++) {
    obj.subscriber.entitlements[coreEnts[c]] = Object.assign({}, locketEnt);
  }

  for (var fp = 0; fp < filterProds.length; fp++) {
    var fpid = filterProds[fp];
    obj.subscriber.subscriptions[fpid] = Object.assign({}, locketSub, {
      display_name: fpid,
      product_identifier: fpid,
      product_plan_identifier: fpid
    });
  }

  for (var fe = 0; fe < filterEnts.length; fe++) {
    obj.subscriber.entitlements[filterEnts[fe]] = Object.assign({}, locketEnt, {
      product_identifier: filterProds[0],
      product_plan_identifier: filterProds[0]
    });
  }

  obj.subscriber.subscriber_attributes = obj.subscriber.subscriber_attributes || {};
  obj.subscriber.subscriber_attributes["locket_gold_badge"] = { value: "true", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["locket_gold_badge_small"] = { value: "true", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["locket_gold_badge_text"] = { value: "LOCKET GOLD SINCE 2005", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["locket_gold_since"] = { value: PURCHASED, updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["locket_verified"] = { value: "true", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["verified"] = { value: "true", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["badge"] = { value: "verified", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["subscription_entitlement"] = { value: "locket_gold", updated_at_ms: REQUEST_DATE_MS };
  obj.subscriber.subscriber_attributes["is_gold"] = { value: "true", updated_at_ms: REQUEST_DATE_MS };

  $done({
    headers: buildResponseHeaders($response && $response.headers),
    body: JSON.stringify(obj)
  });
})();
