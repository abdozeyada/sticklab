/* StickLab orders: sheet row + email copy (with photos) + Telegram message (with photo).
   Secrets live in Project Settings > Script properties, never in this file:
     TELEGRAM_TOKEN  the bot token from BotFather
     TELEGRAM_CHAT   the chat id that receives orders
   Limited discount codes are counted here, on the server, not in the page:
     COUPON_USES_FIRST10   how many orders used the code (set it to 0 to reset the code)
     COUPON_REFS_FIRST10   order numbers that already used it, so a resend is not counted twice
   After any change: Deploy > Manage deployments > pencil > Version: New version > Deploy. */

var SHEET_ID = '1VLTtl_OD8WhbPIPy-1CwDIYb1sRTZfvLBDD7dWzKlYQ';
var TAB = 'Orders';
var EMAIL = 'abdozeyadam@gmail.com';

/* الأكواد اللي ليها عدد استخدامات محدود.
   pct = نسبة الخصم، limit = عدد الأوردرات اللي الكود ينفع فيها. */
var LIMITED_COUPONS = {
  FIRST10: { pct: 10, limit: 10, uses: 'COUPON_USES_FIRST10', refs: 'COUPON_REFS_FIRST10' }
};

function num(v) {
  var n = Number(v);
  return isNaN(n) ? 0 : n;
}

function normCode(c) {
  return String(c || '').trim().toUpperCase();
}

function couponCfg(code) {
  var c = normCode(code);
  return LIMITED_COUPONS[c] ? LIMITED_COUPONS[c] : null;
}

function couponUses(cfg) {
  var n = num(PropertiesService.getScriptProperties().getProperty(cfg.uses));
  return n < 0 ? 0 : Math.floor(n);
}

function couponRefs(cfg) {
  var raw = PropertiesService.getScriptProperties().getProperty(cfg.refs);
  if (!raw) return [];
  try {
    var a = JSON.parse(raw);
    return Object.prototype.toString.call(a) === '[object Array]' ? a : [];
  } catch (err) { return []; }
}

/* الخصم بيتحسب هنا وبس. الكود المحدود بيتقفل ويتعدّ في Script Properties،
   فلو حد عدّل الصفحة أو بعت الطلب لوحده، العدد لسه محسوب على السيرفر. */
function resolveCoupon(o) {
  var code = normCode(o.coupon);
  var sub = num(o.subtotal), ship = num(o.shipping);
  var cfg = couponCfg(code);
  o.coupon = code;
  o.subtotal = sub;
  o.shipping = ship;

  /* كود عادي أو مفيش كود: زي ما هو، بس الخصم ميزيدش عن سعر المنتجات */
  if (!cfg) {
    var d = Math.max(0, Math.min(sub, Math.round(num(o.discount))));
    o.discount = d;
    o.total = sub - d + ship;
    o.couponState = code ? (d > 0 ? 'applied' : 'pending') : '';
    return o;
  }

  var props = PropertiesService.getScriptProperties();
  var lock = LockService.getScriptLock();
  var locked = false;
  try { locked = lock.tryLock(30000); } catch (err) { locked = false; }
  if (locked) {
    try {
      var used = couponUses(cfg);
      var refs = couponRefs(cfg);
      var ref = String(o.ref || '');
      if (ref && refs.indexOf(ref) > -1) {
        /* نفس الأوردر اتبعت تاني (الشبكة قطعت مثلًا): مبيتحسبش استخدام تاني */
        o.couponState = 'applied';
      } else if (used < cfg.limit) {
        used = used + 1;
        props.setProperty(cfg.uses, String(used));
        refs.push(ref || ('noref-' + new Date().getTime()));
        props.setProperty(cfg.refs, JSON.stringify(refs.slice(-200)));
        o.couponState = 'applied';
      } else {
        o.couponState = 'expired';
      }
      o.couponRemaining = Math.max(0, cfg.limit - used);
    } finally {
      lock.releaseLock();
    }
  } else {
    /* مقدرناش نقفل: منوزعش خصم محدود من غير عدّ */
    o.couponState = 'busy';
    o.couponRemaining = Math.max(0, cfg.limit - couponUses(cfg));
  }

  if (o.couponState === 'applied') {
    var v = Math.round(sub * cfg.pct / 100);
    o.discount = Math.max(0, Math.min(sub, v));
  } else {
    o.discount = 0;
  }
  o.total = sub - o.discount + ship;
  return o;
}

function couponNote(o) {
  if (!o.coupon) return '';
  var s = ' · كود خصم: ' + o.coupon;
  if (o.couponState === 'applied' && o.discount > 0) s += ' (−' + o.discount + ' ج.م)';
  else if (o.couponState === 'expired') s += ' (الكود خلص، محسوب بالسعر الكامل)';
  else if (o.couponState === 'busy') s += ' (متحسبش، محسوب بالسعر الكامل)';
  else if (o.couponState === 'pending') s += ' (يتأكد على التليفون)';
  return s;
}

function doPost(e) {
  var out = { ok: false };
  try {
    var o = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('TELEGRAM_TOKEN');
    var chat = props.getProperty('TELEGRAM_CHAT');
    var photos = o.photos || [];

    resolveCoupon(o);

    /* 1) الصف في الشيت */
    try {
      var sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB);
      sh.appendRow([
        o.ref, new Date(), o.name, "'" + o.phone, o.region, o.address,
        (o.items || []).map(function (i) { return i.desc || (i.item + ' × ' + i.qty); }).join(' | '),
        o.subtotal, o.shipping, o.total,
        (o.note || '-') + couponNote(o),
        o.colors || '-',
        o.discount || 0
      ]);
      out.sheet = true;
    } catch (err) { out.sheet = String(err); }

    /* 2) الإيميل، ومعاه الصور */
    try {
      var opts = { to: EMAIL, subject: 'طلب جديد ' + o.ref + ' · ' + o.total + ' ج.م', body: orderText(o) };
      if (photos.length) {
        opts.attachments = photos.map(function (p) {
          return Utilities.newBlob(Utilities.base64Decode(p.data), p.type || 'image/jpeg', p.name || (o.ref + '.jpg'));
        });
      }
      MailApp.sendEmail(opts);
      out.mail = true;
    } catch (err) { out.mail = String(err); }

    /* 3) تيليجرام: رسالة، وصورة معاها لو فيه */
    if (token && chat) {
      try {
        var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
          method: 'post', contentType: 'application/json', muteHttpExceptions: true,
          payload: JSON.stringify({ chat_id: chat, text: orderText(o), disable_web_page_preview: true })
        });
        out.telegram = JSON.parse(r.getContentText()).ok === true;
        if (photos.length && out.telegram) {
          var sent = 0;
          photos.forEach(function (p) {
            var blob = Utilities.newBlob(Utilities.base64Decode(p.data), p.type || 'image/jpeg', p.name || (o.ref + '.jpg'));
            var up = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendPhoto', {
              method: 'post', muteHttpExceptions: true,
              payload: { chat_id: String(chat), caption: o.ref + ' · صورة الفريم', photo: blob }
            });
            if (JSON.parse(up.getContentText()).ok === true) sent++;
          });
          out.photos = sent + '/' + photos.length;
        }
      } catch (err) { out.telegram = String(err); }
    } else {
      out.telegram = 'no token/chat in Script properties';
    }

    out.ok = true;
    out.ref = o.ref;
    /* الصفحة بتقرا اللي جاي ده عشان تظبط الإجمالي لو الكود اتأخر أو خلص */
    out.coupon = o.coupon || '';
    out.couponState = o.couponState || '';
    out.discount = o.discount || 0;
    out.total = o.total;
  } catch (err) {
    out.error = String(err);
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function orderText(o) {
  var L = [];
  L.push('طلب جديد من ستيك لاب · ' + o.ref);
  L.push('');
  (o.items || []).forEach(function (i) {
    L.push('• ' + (i.desc || (i.item + ' × ' + i.qty)) + ' = ' + i.price + ' ج.م');
    if (i.url) L.push('  ' + i.url);
  });
  L.push('');
  L.push('المنتجات: ' + o.subtotal + ' ج.م');
  if (o.discount > 0) L.push('الخصم (' + o.coupon + '): - ' + o.discount + ' ج.م');
  if (o.couponState === 'expired') L.push('كود ' + o.coupon + ': خلص ومحسوبش، الأوردر بالسعر الكامل');
  if (o.couponState === 'busy') L.push('كود ' + o.coupon + ': متحسبش، الأوردر بالسعر الكامل');
  if (o.couponState === 'pending') L.push('كود ' + o.coupon + ': يتأكد على التليفون');
  L.push('الشحن: ' + o.shipping + ' ج.م');
  L.push('الإجمالي: ' + o.total + ' ج.م');
  if (o.couponState === 'applied' && typeof o.couponRemaining === 'number') {
    L.push('فضل في كود ' + o.coupon + ': ' + o.couponRemaining + ' استخدام');
  }
  L.push('');
  L.push('الاسم: ' + (o.name || '-'));
  L.push('الموبايل: ' + (o.phone || '-'));
  L.push('المنطقة: ' + (o.region || '-'));
  L.push('العنوان: ' + (o.address || '-'));
  if (o.note) L.push('ملاحظة: ' + o.note);
  if (o.colors) L.push('لون الفريم: ' + o.colors);
  L.push('الصور: ' + ((o.photos || []).length ? (o.photos.length + ' صورة') : 'مفيش'));
  L.push('');
  L.push('الوقت: ' + Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm'));
  return L.join('\n');
}

/* doGet بيستخدمه المتجر يسأل: الكود لسه شغال ولا خلص؟ (من غير ما يسجل أي حاجة)
   ولو فتحت اللينك من المتصفح: ?action=coupon&code=FIRST10 بيوريك العدد المستخدم. */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var out = { ok: true, service: 'sticklab orders' };
  if (p.action === 'coupon') {
    var code = normCode(p.code);
    var cfg = couponCfg(code);
    if (cfg) {
      var used = couponUses(cfg);
      out.coupon = {
        code: code, valid: used < cfg.limit, pct: cfg.pct,
        used: used, limit: cfg.limit, remaining: Math.max(0, cfg.limit - used)
      };
    } else {
      out.coupon = { code: code, known: false };
    }
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}
