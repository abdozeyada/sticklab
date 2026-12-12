/* StickLab orders proxy.
   Sheet row + email copy + Telegram push to Abdo.
   Secrets live in Script Properties, never in this file and never in the page:
     TELEGRAM_TOKEN  the bot token from BotFather
     TELEGRAM_CHAT   his chat id
     SHEET_ID        optional override, defaults to the orders sheet below
   Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
   The /exec URL goes into assets/app.js as TELEGRAM_URL. */

var SHEET_ID = PropertiesService.getScriptProperties().getProperty('SHEET_ID') || '1VLTtl_OD8WhbPIPy-1CwDIYb1sRTZfvLBDD7dWzKlYQ';
var TAB      = 'Orders';
var EMAIL    = 'abdozeyadam@gmail.com';
var STORE    = 'https://abdozeyada.github.io/sticklab';

function doPost(e) {
  var out = { ok: false };
  try {
    var o = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('TELEGRAM_TOKEN');
    var chat  = props.getProperty('TELEGRAM_CHAT');

    /* 1) الصف في الشيت */
    try {
      var sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB);
      sh.appendRow([
        o.ref, new Date(), o.name, "'" + o.phone, o.region, o.address,
        (o.items || []).map(function (i) { return i.desc || (i.item + ' × ' + i.qty); }).join(' | '),
        o.subtotal, o.shipping, o.total,
        (o.note || '-') + (o.coupon ? ' · كود خصم: ' + o.coupon : '')
      ]);
      out.sheet = true;
    } catch (err) { out.sheet = String(err); }

    /* 2) الإيميل */
    try {
      MailApp.sendEmail({
        to: EMAIL,
        subject: 'طلب جديد ' + o.ref + ' · ' + o.total + ' ج.م',
        body: orderText(o)
      });
      out.mail = true;
    } catch (err) { out.mail = String(err); }

    /* 3) تيليجرام */
    if (token && chat) {
      try {
        var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
          method: 'post',
          contentType: 'application/json',
          muteHttpExceptions: true,
          payload: JSON.stringify({
            chat_id: chat,
            text: orderText(o),
            disable_web_page_preview: true
          })
        });
        var j = JSON.parse(r.getContentText());
        out.telegram = !!j.ok;
      } catch (err) { out.telegram = String(err); }
    } else {
      out.telegram = 'no token/chat in Script Properties';
    }

    out.ok = true;
    out.ref = o.ref;
  } catch (err) {
    out.error = String(err);
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function orderText(o) {
  var lines = [];
  lines.push('طلب جديد من ستيك لاب · ' + o.ref);
  lines.push('');
  (o.items || []).forEach(function (i) {
    lines.push('• ' + (i.desc || (i.item + ' × ' + i.qty)) + ' = ' + i.price + ' ج.م');
    if (i.url) lines.push('  ' + i.url);
  });
  lines.push('');
  lines.push('المنتجات: ' + o.subtotal + ' ج.م');
  if (o.discount > 0) lines.push('الخصم (' + o.coupon + '): - ' + o.discount + ' ج.م');
  lines.push('الشحن: ' + o.shipping + ' ج.م');
  lines.push('الإجمالي: ' + o.total + ' ج.م');
  lines.push('');
  lines.push('الاسم: ' + (o.name || '-'));
  lines.push('الموبايل: ' + (o.phone || '-'));
  lines.push('المنطقة: ' + (o.region || '-'));
  lines.push('العنوان: ' + (o.address || '-'));
  if (o.note) lines.push('ملاحظة: ' + o.note);
  lines.push('');
  lines.push('الوقت: ' + Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm'));
  return lines.join('\n');
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: 'sticklab orders' })).setMimeType(ContentService.MimeType.JSON);
}
