const fs = require('fs');
const assert = require('assert');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const locket30s = fs.readFileSync(path.join(ROOT, 'Module/js/Locket_30s.js'), 'utf8');
const locketGold = fs.readFileSync(path.join(ROOT, 'Module/js/Locket_Gold.js'), 'utf8');

console.log('=== KariScript Locket Test Suite ===');

const pngPath = path.join(ROOT, 'Module/assets/frame_20_10.png');
assert(fs.existsSync(pngPath), 'frame_20_10.png missing');
const buf = fs.readFileSync(pngPath);
assert(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'Invalid PNG');
assert.strictEqual(buf.readUInt32BE(16), 1080);
assert.strictEqual(buf.readUInt32BE(20), 1080);
console.log('  [PASS] Asset frame_20_10.png (1080x1080 PNG)');

const fn30s = new Function('$request', '$response', '$done', locket30s);
let res = null;
fn30s(
  { url: 'https://firebaseremoteconfig.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:fetch', headers: {} },
  { status: 200, headers: { ETag: '"old"' }, body: JSON.stringify({ state: 'NO_CHANGE', entries: { video_duration: '5.0' } }) },
  (v) => { res = v; }
);
const fb = JSON.parse(res.body);
assert.strictEqual(fb.state, 'UPDATE');
assert.strictEqual(fb.entries.video_duration, '60.0');
assert.strictEqual(fb.entries.upload_main_image_size, '2160');
const cam = JSON.parse(fb.entries.camera);
assert.strictEqual(cam.max_duration, 60.0);
const frameEvent = JSON.parse(fb.entries.widget_frame_event);
assert(frameEvent.url.includes('Karis-tlg/KariScript/main/Module/assets/frame_20_10.png'), 'Frame URL must point to Karis-tlg/KariScript');
assert(!locket30s.includes('K4Z3X0R/NguyenNgocAnhTu'), 'Locket_30s.js still contains upstream repo URL');
console.log('  [PASS] Locket_30s.js Firebase Remote Config & Karis-tlg URL');

let reqOut = null;
fn30s(
  { url: 'https://us-central1-locket-4252a.cloudfunctions.net/photoboothMoment', headers: {} },
  undefined,
  (v) => { reqOut = v; }
);
assert.strictEqual(reqOut.response.status, 200);
assert.strictEqual(JSON.parse(reqOut.response.body).result.success, true);

let filterReqOut = null;
fn30s(
  {
    url: 'https://us-central1-locket-4252a.cloudfunctions.net/generateFilteredImage',
    headers: {},
    body: JSON.stringify({ data: { sticker_id: 'stk_dio_disco' } })
  },
  undefined,
  (v) => { filterReqOut = v; }
);
const filterParsed = JSON.parse(filterReqOut.body);
assert.strictEqual(filterParsed.data.sticker_id, 'disco_lights');
assert(filterParsed.data.prompt && filterParsed.data.prompt.length > 10);
console.log('  [PASS] Locket_30s.js Request phase (photobooth & AI filter remap)');

const fnGold = new Function('$request', '$response', '$done', locketGold);
let goldReq = null;
fnGold(
  { url: 'https://api.revenuecat.com/v1/subscribers/u1', headers: { 'If-None-Match': '"abc"', 'X-RevenueCat-ETag': 'xyz' } },
  undefined,
  (v) => { goldReq = v; }
);
assert.strictEqual(goldReq.headers['If-None-Match'], undefined);
assert.strictEqual(goldReq.headers['X-RevenueCat-ETag'], undefined);

let goldRes = null;
fnGold(
  { url: 'https://api.revenuecat.com/v1/subscribers/u1', headers: { 'User-Agent': 'Locket/1.144.0' } },
  { status: 200, headers: { ETag: '"123"' }, body: JSON.stringify({ subscriber: { entitlements: { old: { expires_date: '2020-01-01T00:00:00Z' } }, subscriptions: {} } }) },
  (v) => { goldRes = v; }
);
const rc = JSON.parse(goldRes.body);
assert.strictEqual(rc.subscriber.entitlements.old, undefined, 'Expired entitlement should be removed');
assert.strictEqual(rc.subscriber.entitlements.Gold.ownership_type, 'PURCHASED');
assert.strictEqual(rc.subscriber.entitlements.Gold.expires_date, '2099-12-31T23:59:59Z');
assert.strictEqual(rc.subscriber.subscriptions.locket_1600_1y.is_sandbox, false);
assert.strictEqual(rc.subscriber.subscriber_attributes.locket_gold_badge.value, 'true');
assert.strictEqual(goldRes.headers['Cache-Control'], 'no-store, no-cache, must-revalidate');
console.log('  [PASS] Locket_Gold.js RevenueCat request & response');
console.log('ALL LOCKET TESTS PASSED');
