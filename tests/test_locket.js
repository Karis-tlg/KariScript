const fs = require('fs');
const assert = require('assert');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const locket30s = fs.readFileSync(path.join(ROOT, 'Module/js/Locket_30s.js'), 'utf8');
const locketGold = fs.readFileSync(path.join(ROOT, 'Module/js/Locket_Gold.js'), 'utf8');

console.log('=== KariScript Comprehensive Locket Test Suite ===');

// 1. Asset check
const pngPath = path.join(ROOT, 'Module/assets/frame_20_10.png');
assert(fs.existsSync(pngPath), 'frame_20_10.png missing');
const buf = fs.readFileSync(pngPath);
assert(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'Invalid PNG');
assert.strictEqual(buf.readUInt32BE(16), 1080);
assert.strictEqual(buf.readUInt32BE(20), 1080);
console.log('  [PASS] Asset frame_20_10.png (1080x1080 RGBA PNG)');

const fn30s = new Function('$request', '$response', '$done', '$task', locket30s);

// 2. Locket_30s.js - Firebase Remote Config response
let res = null;
fn30s(
  { url: 'https://firebaseremoteconfig.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:fetch', headers: {} },
  { status: 200, headers: { ETag: '"old"' }, body: JSON.stringify({ state: 'NO_CHANGE', entries: { video_duration: '5.0' } }) },
  (v) => { res = v; },
  undefined
);
const fb = JSON.parse(res.body);
assert.strictEqual(fb.state, 'UPDATE');
assert.strictEqual(fb.entries.video_duration, '60.0');
assert.strictEqual(fb.entries.upload_main_image_size, '2160');
assert.strictEqual(JSON.parse(fb.entries.camera).max_duration, 60.0);
assert(res.headers.etag.startsWith('"kariscript-locket-'), 'ETag must have kariscript-locket prefix');
assert(JSON.parse(fb.entries.widget_frame_event).url.includes('Karis-tlg/KariScript/main/Module/assets/frame_20_10.png'));
assert(!locket30s.includes('K4Z3X0R/NguyenNgocAnhTu'), 'Locket_30s.js still contains upstream repo URL');
console.log('  [PASS] Locket_30s.js Firebase Remote Config (60s, 4K, ETag, Karis-tlg URL)');

// 3. Locket_30s.js - Request phase (clean no-op, Shadowrocket + Quantumult X + AI filter remap)
let noopReq = null;
fn30s({ url: 'https://firebaseremoteconfig.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:fetch', headers: { 'Content-Type': 'application/json' }, body: '{}' }, undefined, (v) => { noopReq = v; }, undefined);
assert.deepStrictEqual(noopReq, {}, 'Unchanged request must return $done({})');

let srMock = null;
fn30s({ url: 'https://us-central1-locket-4252a.cloudfunctions.net/photoboothMoment', headers: {} }, undefined, (v) => { srMock = v; }, undefined);
assert.strictEqual(srMock.response.status, 200);

let qxMock = null;
fn30s({ url: 'https://api.locketcamera.com/changeProfileInfo', headers: {} }, undefined, (v) => { qxMock = v; }, {});
assert.strictEqual(qxMock.status, 'HTTP/1.1 200 OK');
assert.strictEqual(JSON.parse(qxMock.body).data.badge, 'locket_gold');

let filterReqOut = null;
fn30s(
  { url: 'https://us-central1-locket-4252a.cloudfunctions.net/generateFilteredImage', headers: { 'If-None-Match': '"1"' }, body: JSON.stringify({ data: { sticker_id: 'stk_dio_disco' } }) },
  undefined,
  (v) => { filterReqOut = v; },
  undefined
);
assert.strictEqual(filterReqOut.headers['If-None-Match'], undefined);
assert.strictEqual(JSON.parse(filterReqOut.body).data.sticker_id, 'disco_lights');
console.log('  [PASS] Locket_30s.js Request phase (no-op clean, Shadowrocket + QX + AI filter)');

// 4. Locket_30s.js - Response phase: generateFilteredImage, fetchUserV2, and non-JSON fail-safe
let filterResOut = null;
fn30s(
  { url: 'https://us-central1-locket-4252a.cloudfunctions.net/generateFilteredImage', headers: {} },
  { status: 402, headers: {}, body: JSON.stringify({ error: { message: 'Payment required', details: { preview_url: 'https://example.com/a.jpg' } } }) },
  (v) => { filterResOut = v; },
  undefined
);
assert.strictEqual(filterResOut.status, 200);
assert.strictEqual(JSON.parse(filterResOut.body).result.unlocked, true);

let fetchUserOut = null;
fn30s(
  { url: 'https://api.locketcamera.com/fetchUserV2', headers: {} },
  { status: 200, headers: {}, body: JSON.stringify({ result: { data: { uid: 'u123', username: 'karis', badge: null }, status: 200 } }) },
  (v) => { fetchUserOut = v; },
  undefined
);
assert.strictEqual(JSON.parse(fetchUserOut.body).result.data.badge, 'locket_gold');
assert.strictEqual(JSON.parse(fetchUserOut.body).result.data.is_gold, true);

let nonJsonLocketOut = null;
fn30s(
  { url: 'https://api.locketcamera.com/users/u123', headers: {} },
  { status: 401, headers: {}, body: 'Unauthorized' },
  (v) => { nonJsonLocketOut = v; },
  undefined
);
assert.deepStrictEqual(nonJsonLocketOut, {}, 'Non-JSON api.locketcamera.com must fail-safe to $done({}), never fall through to Firebase config');
console.log('  [PASS] Locket_30s.js Response phase (402 bypass, fetchUserV2 Gold badge & fail-safe)');

// 5. Locket_Gold.js - Request, Subscribers, Mapping, Offerings, and Fail-safe
const fnGold = new Function('$request', '$response', '$done', locketGold);
let goldReq = null;
fnGold({ url: 'https://api.revenuecat.com/v1/subscribers/u1', headers: { 'If-None-Match': '"abc"', 'X-RevenueCat-ETag': 'xyz' } }, undefined, (v) => { goldReq = v; });
assert.strictEqual(goldReq.headers['If-None-Match'], undefined);
assert.strictEqual(goldReq.headers['X-RevenueCat-ETag'], undefined);

let goldNoopReq = null;
fnGold({ url: 'https://api.revenuecat.com/v1/subscribers/u1', headers: { 'User-Agent': 'Locket/1.144.0' } }, undefined, (v) => { goldNoopReq = v; });
assert.deepStrictEqual(goldNoopReq, {});

let badRes = null;
fnGold({ url: 'https://api.revenuecat.com/v1/subscribers/u1' }, { status: 500, body: 'not-json' }, (v) => { badRes = v; });
assert.deepStrictEqual(badRes, {});

let mapRes = null;
fnGold({ url: 'https://api.revenuecat.com/v1/product_entitlement_mapping' }, { status: 200, headers: {}, body: '{}' }, (v) => { mapRes = v; });
assert(JSON.parse(mapRes.body).product_entitlement_mapping.locket_1600_1y.entitlements.includes('Gold'));

let offRes = null;
fnGold({ url: 'https://api.revenuecat.com/v1/subscribers/u1/offerings' }, { status: 200, headers: {}, body: '{"offerings":[]}' }, (v) => { offRes = v; });
assert.strictEqual(JSON.parse(offRes.body).current_offering_id, 'default');

let goldRes = null;
fnGold(
  { url: 'https://api.revenuecat.com/v1/subscribers/u1?foo=1', headers: { 'User-Agent': 'Locket/1.144.0' } },
  { status: 200, headers: { ETag: '"123"' }, body: "while(1);\n" + JSON.stringify({ subscriber: { original_app_user_id: 'real_uid_99', entitlements: { old: { expires_date: '2020-01-01T00:00:00Z' } }, subscriptions: {} } }) },
  (v) => { goldRes = v; }
);
const rc = JSON.parse(goldRes.body);
assert.strictEqual(rc.subscriber.original_app_user_id, 'real_uid_99');
assert.strictEqual(rc.subscriber.entitlements.old, undefined);
assert.strictEqual(rc.subscriber.entitlements.Gold.ownership_type, 'PURCHASED');
assert.strictEqual(rc.subscriber.entitlements.Gold.expires_date, '2099-12-31T23:59:59Z');
assert.strictEqual(rc.subscriber.subscriptions.locket_1600_1y.is_sandbox, false);
assert.strictEqual(rc.subscriber.subscriptions.locket_199_1m.product_identifier, 'locket_199_1m');
assert.strictEqual(rc.subscriber.subscriber_attributes.locket_gold_badge.value, 'true');
assert.strictEqual(goldRes.headers['Cache-Control'], 'no-store, no-cache, must-revalidate');
console.log('  [PASS] Locket_Gold.js RevenueCat request, response, mapping, offerings & fail-safe');
console.log('ALL LOCKET TESTS PASSED');
