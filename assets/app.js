(function(){
  "use strict";
  var SINGLE = window.SL_SINGLE || null;
  var PAGE = window.SL_PAGE || null;
  /* ====== رقم واتساب المتجر ======
     كل روابط الواتساب في المتجر بتتبني من السطر ده وبس. بدّل الرقم من هنا.
     الصيغة دولية: كود مصر 20 وبعدها الرقم بدون الصفر اللي في الأول. */
  var WA_NUMBER = "201125874154";
  var STORE_URL = "https://abdozeyada.github.io/sticklab";
  /* لينك الـ Apps Script بعد النشر (Web app /exec). فاضي = التيليجرام مقفول.
     التوكن مش هنا، هو محفوظ في Script Properties على السيرفر. */
  var TELEGRAM_URL = "https://script.google.com/macros/s/AKfycbyQXqPSFACWMGXo1LJmSeWN0l-VKzHSwg08xCUY9HggzcMdKPGuqTUrKViKLfOIfTIh/exec";
  var CUR = "ج.م";

  var REGIONS = [
    {id:"delta", ar:"القاهرة والجيزة والدلتا والإسكندرية والزقازيق", fee:100},
    {id:"canal", ar:"مدن القناة", fee:125},
    {id:"north", ar:"شمال الصعيد", fee:140},
    {id:"south", ar:"جنوب الصعيد", fee:165}
  ];

  /* أحجام باكدجات الستيكرات */
  var SIZES = [
    {id:"s5", ar:"باكدج 5 ستيكرات", short:"5", price:35, min:1},
    {id:"s10", ar:"باكدج 10 ستيكرات", short:"10", price:65, min:1},
    {id:"s15", ar:"باكدج 15 ستيكرة", short:"15", price:100, min:1},
    {id:"smore", ar:"أكتر من 15 ستيكرة", short:"+15", price:5, min:16, per:true}
  ];
  var sizeById = {};
  SIZES.forEach(function(s){ sizeById[s.id] = s; });

  /* المجموعات: الصورة في assets/img */
  var STICKERS = [
    {id:"aot",   en:"Attack on Titan", ar:"أتاك أون تايتن", img:"assets/img/pack-aot.jpg?v=2", alt:"شيت ستيكرات Attack on Titan"},
    {id:"bb",    en:"Breaking Bad",    ar:"بريكنج باد",    img:"assets/img/pack-breakingbad.jpg?v=2", alt:"شيت ستيكرات Breaking Bad"},
    {id:"eng",   en:"Engineer",        ar:"إنجينير",        img:"assets/img/pack-engineer.jpg?v=2", alt:"شيت ستيكرات Engineer"},
    {id:"dent",  en:"Dentist",         ar:"دينتيست",        img:"assets/img/pack-dentist.jpg?v=2", alt:"شيت ستيكرات Dentist"},
    {id:"eg",    en:"Egypt",           ar:"مصر",            img:"assets/img/pack-egypt.jpg?v=2", alt:"شيت ستيكرات Egypt"},
    {id:"memes", en:"Memes",           ar:"ميمز",           img:"assets/img/pack-memes.jpg?v=2", alt:"شيت ستيكرات Memes"},
    {id:"rap",   en:"Rappers",         ar:"راب",            img:"assets/img/pack-rappers.jpg?v=2", alt:"شيت ستيكرات Rappers"},
    {id:"val",   en:"Valorant",        ar:"فالورانت",       img:"assets/img/pack-valorant.jpg?v=2", alt:"شيت ستيكرات Valorant"},
    {id:"gym",   en:"Gym",             ar:"جيم",            img:"assets/img/pack-gym.jpg?v=2", alt:"شيت ستيكرات Gym"},
    {id:"pharm", en:"Pharmacist",      ar:"صيدلي",          img:"assets/img/pack-pharmacist.jpg?v=2", alt:"شيت ستيكرات Pharmacist"},
    {id:"pink",  en:"Pink",            ar:"بينك",           img:"assets/img/pack-pink.jpg?v=2", alt:"شيت ستيكرات Pink"},
    {id:"rma",   en:"Real Madrid",     ar:"ريال مدريد",     img:"assets/img/pack-realmadrid.jpg?v=2", alt:"شيت ستيكرات Real Madrid"},
    {id:"doc",   en:"Doctor",          ar:"دكتور",          img:"assets/img/pack-doctor.jpg?v=2", alt:"شيت ستيكرات Doctor"},
    {id:"barca", en:"Barcelona",       ar:"برشلونة",        img:"assets/img/pack-barcelona.jpg?v=2", alt:"شيت ستيكرات Barcelona"}
  ];

  var POSTERS = [
    {id:"p2030f", ar:"فريم %s", en:"20 x 30 cm", price:250, min:1, custom:true,
     img:"assets/img/frame-2030.jpg", alt:"فريم 20×30 ببوستر مكتوب عليه Design your frame"},
    {id:"p3040f", ar:"فريم %s", en:"30 x 40 cm", price:350, min:1, custom:true,
     img:"assets/img/frame-3040.jpg", alt:"فريم 30×40 ببوستر مكتوب عليه Design your frame"}
  ];
  POSTERS[0].ar = POSTERS[0].ar.replace("%s", "\u206620×30\u2069");
  POSTERS[1].ar = POSTERS[1].ar.replace("%s", "\u206630×40\u2069");

  /* بوسترات بتصميمات جاهزة: 20×30 = 220 ج.م، 30×40 = 300 ج.م */
  var READY_PRICE = {s20:220, s30:300};
  var READY = [
    {id:"pf-barca-1", cat:"football", ar:"برشلونة · الشعار والخطوط", en:"Barcelona Crest", img:"assets/img/pf-barca-1.jpg", alt:"بوستر برشلونة بالشعار والخطوط على خلفية سودا"},
    {id:"pf-barca-2", cat:"football", ar:"برشلونة · التلاتي", en:"Barcelona MSN", img:"assets/img/pf-barca-2.jpg", alt:"بوستر برشلونة بميسي وسواريز ونيمار"},
    {id:"pf-barca-3", cat:"football", ar:"برشلونة · BARCA", en:"Barca Type", img:"assets/img/pf-barca-3.jpg", alt:"بوستر برشلونة بخلفية الخطوط وكلمة BARCA"},
    {id:"pf-rma-1", cat:"football", ar:"ريال مدريد · Heritage", en:"Real Madrid Heritage", img:"assets/img/pf-rma-1.jpg", alt:"بوستر ريال مدريد بكولاج تاريخ النادي"},
    {id:"pf-rma-2", cat:"football", ar:"ريال مدريد · الشعار", en:"Real Madrid Crest", img:"assets/img/pf-rma-2.jpg", alt:"بوستر ريال مدريد بالشعار على قماش رمادي"},
    {id:"pf-rma-3", cat:"football", ar:"ريال مدريد · الفريق", en:"Real Madrid Squad", img:"assets/img/pf-rma-3.jpg", alt:"بوستر ريال مدريد براموس ومودريتش ورونالدو"},
    {id:"pf-ronaldo", cat:"football", ar:"رونالدو · مانشستر يونايتد", en:"Ronaldo · Man United", img:"assets/img/pf-ronaldo.jpg", alt:"بوستر رونالدو بقميص مانشستر يونايتد"},
    {id:"pf-maaloul", cat:"football", ar:"معلول · الأهلي", en:"Maaloul · Al Ahly", img:"assets/img/pf-maaloul.jpg", alt:"بوستر معلول بقميص الأهلي رقم 21"},
    {id:"pf-hadary", cat:"football", ar:"أبو تريكة · منتخب مصر", en:"Aboutrika · Egypt", img:"assets/img/pf-hadary.jpg", alt:"بوستر أبو تريكة بقميص منتخب مصر رافع كأس أمم أفريقيا وكلمة الحرية"},
    {id:"pf-car-amg", cat:"cars", ar:"مرسيدس AMG GT", en:"Mercedes AMG GT", img:"assets/img/pf-car-amg.jpg", alt:"بوستر مرسيدس AMG GT بلاك سيريز"},
    {id:"pf-car-red", cat:"cars", ar:"أودي R8", en:"Audi R8", img:"assets/img/pf-car-red.jpg", alt:"بوستر أودي R8 حمرا"},
    {id:"pf-car-m5", cat:"cars", ar:"بي إم دبليو M5", en:"BMW M5", img:"assets/img/pf-car-m5.jpg", alt:"بوستر بي إم دبليو M5 رمادي"},
    {id:"pf-car-ferrari", cat:"cars", ar:"فيراري · كولاج", en:"Ferrari Collage", img:"assets/img/pf-car-ferrari.jpg", alt:"بوستر فيراري بكولاج صور العربية"},
    {id:"pf-car-911", cat:"cars", ar:"بورش 911 تيربو S", en:"Porsche 911 Turbo S", img:"assets/img/pf-car-911.jpg", alt:"بوستر بورش 911 تيربو S"},
    {id:"pf-car-m3", cat:"cars", ar:"بي إم دبليو M3 E30", en:"BMW M3 E30", img:"assets/img/pf-car-m3.jpg", alt:"بوستر بي إم دبليو M3 E30 بخطوط M"},
    {id:"pf-art-1", cat:"mood", ar:"كولاج · أبيض وأسود", en:"Monochrome Collage", img:"assets/img/pf-art-1.jpg", alt:"بوستر كولاج أبيض وأسود بإيدين ووجوه"},
    {id:"pf-art-2", cat:"mood", ar:"Think Less Do More", en:"Think Less Do More", img:"assets/img/pf-art-2.jpg", alt:"بوستر تايبوجرافي Think Less Do More"},
    {id:"pf-art-3", cat:"mood", ar:"دوبامين", en:"Dopamine", img:"assets/img/pf-art-3.jpg", alt:"بوستر دوبامين بعين ومخ وأقراص وموزة"},
    {id:"pf-art-4", cat:"mood", ar:"أقنعة", en:"Masks", img:"assets/img/pf-art-4.jpg", alt:"بوستر سريالي لشخص واقف حواليه أقنعة طايرة"},
    {id:"pf-mov-1", cat:"movies", ar:"إنترستيلار", en:"Interstellar", img:"assets/img/pf-mov-1.jpg", alt:"بوستر إنترستيلار برائد فضاء وكوكب"},
    {id:"pf-mov-2", cat:"movies", ar:"بيكي بلایندرز", en:"Peaky Blinders", img:"assets/img/pf-mov-2.jpg", alt:"بوستر بيكي بلایندرز بتصميم جرايد WHAT IF IT WORKS"},
    {id:"pf-mov-3", cat:"movies", ar:"فايت كلوب", en:"Fight Club", img:"assets/img/pf-mov-3.jpg", alt:"بوستر فايت كلوب ببراد بيت ودواير حمرا"},
    {id:"pf-mov-4", cat:"movies", ar:"إنسبشن", en:"Inception", img:"assets/img/pf-mov-4.jpg", alt:"بوستر إنسبشن بالدولاب الداير"},
    {id:"pf-mov-5", cat:"movies", ar:"هجوم العمالقة · إرين", en:"Attack on Titan", img:"assets/img/pf-mov-5.jpg", alt:"بوستر هجوم العمالقة بإرين على خلفية سودة"},
    {id:"pf-mov-6", cat:"movies", ar:"صراع العروش · جون سنو", en:"Game of Thrones", img:"assets/img/pf-mov-6.jpg", alt:"بوستر صراع العروش بجون سنو"},
    {id:"pf-mov-7", cat:"movies", ar:"فايت كلوب · تصميم ممزق", en:"Fight Club 1999", img:"assets/img/pf-mov-7.jpg", alt:"بوستر فايت كلوب بتصميم ورق ممزق"},
    {id:"pf-mov-8", cat:"movies", ar:"صراع العروش · الشجرة الحمرا", en:"Game of Thrones", img:"assets/img/pf-mov-8.jpg", alt:"بوستر صراع العروش بالشجرة الحمرا والذيب"},
    {id:"pf-mov-9", cat:"movies", ar:"بريكنج باد", en:"Breaking Bad", img:"assets/img/pf-mov-9.jpg", alt:"بوستر بريكنج باد I AM THE DANGER"},
    {id:"pf-mov-10", cat:"movies", ar:"ذا بويز", en:"The Boys", img:"assets/img/pf-mov-10.jpg", alt:"بوستر ذا بويز بالعلم الأمريكاني"},
    {id:"pf-mov-11", cat:"movies", ar:"فايت كلوب · تعريض مزدوج", en:"Fight Club", img:"assets/img/pf-mov-11.jpg", alt:"بوستر فايت كلوب بتعريض مزدوج"},
    {id:"pf-pink-1", cat:"pink", ar:"قمر بمبي", en:"Pink Moon", img:"assets/img/pf-pink-1.jpg", alt:"بوستر قمر بمبي على خلفية سودة"},
    {id:"pf-pink-2", cat:"pink", ar:"Life is better in pink", en:"Life Is Better In Pink", img:"assets/img/pf-pink-2.jpg", alt:"بوستر Life is better in pink بالكرز"},
    {id:"pf-pink-3", cat:"pink", ar:"سوبر جيرل", en:"Supergirl", img:"assets/img/pf-pink-3.jpg", alt:"بوستر سوبر جيرل على خلفية بمبي"},
    {id:"pf-pink-4", cat:"pink", ar:"Saturn", en:"Life's Better On Saturn", img:"assets/img/pf-pink-4.jpg", alt:"بوستر Life's better on Saturn بكوكب بمبي"},
    {id:"pf-pink-5", cat:"pink", ar:"Pretty Girl Ave.", en:"Pretty Girl Ave.", img:"assets/img/pf-pink-5.jpg", alt:"بوستر لافتة Pretty Girl Ave على خلفية بمبي"},
    {id:"pf-pink-6", cat:"pink", ar:"LILY", en:"Lily", img:"assets/img/pf-pink-6.jpg", alt:"بوستر تحريري بزهرة ليللي على خلفية بمبي"}
  ];
  var SETS = [
    {id:"set-barca", cat:"football", ar:"طقم برشلونة · 3 تصميمات", en:"Barcelona Set", ids:["pf-barca-1","pf-barca-2","pf-barca-3"], off:0.10, img:"assets/img/pf-barca-2.jpg", alt:"طقم 3 بوسترات برشلونة"},
    {id:"set-rma", cat:"football", ar:"طقم ريال مدريد · 3 تصميمات", en:"Real Madrid Set", ids:["pf-rma-1","pf-rma-2","pf-rma-3"], off:0.10, img:"assets/img/pf-rma-1.jpg", alt:"طقم 3 بوسترات ريال مدريد"}
  ];
  function setPrice(st, size, q){ return Math.round(READY_PRICE[size] * st.ids.length * (1 - st.off)) * (q || 1); }
  function setFull(st, size, q){ return READY_PRICE[size] * st.ids.length * (q || 1); }
  var READY_CATS = [
    {id:"football", name:"FOOTBALL", ar:"كورة", cover:"assets/img/pf-barca-1.jpg"},
    {id:"cars", name:"SUPER CARS", ar:"عربيات", cover:"assets/img/pf-car-amg.jpg"},
    {id:"mood", name:"MOOD", ar:"فنية", cover:"assets/img/pf-art-2.jpg"},
    {id:"movies", name:"MOVIES & SERIES", ar:"أفلام ومسلسلات", cover:"assets/img/pf-mov-1.jpg"},
    {id:"pink", name:"PINK", ar:"بينك", cover:"assets/img/pf-pink-2.jpg"}
  ];
  function catRank(id){ var k = 0; READY_CATS.forEach(function(c,i){ if (c.id === id) k = i; }); return k; }
  function buildColls(host, withCustom){
    if (!host) return;
    host.innerHTML = "";
    READY_CATS.forEach(function(c){
      var n = READY.filter(function(r){ return r.cat === c.id; }).length;
      var a = document.createElement("a");
      a.className = "coll";
      a.href = "/sticklab/pc/" + c.id + "/";
      a.innerHTML = '<img src="' + imgSrc(c.cover) + '" alt="بوسترات ' + c.ar + '" loading="lazy">' +
        '<span class="coll-b"><b>' + c.name + '</b><i>' + n + ' تصميم · من ' + READY_PRICE.s20 + ' ' + CUR + '</i></span>';
      host.appendChild(a);
    });
    if (withCustom){
      var a2 = document.createElement("a");
      a2.className = "coll coll--wide";
      a2.href = "/sticklab/frames/";
      a2.innerHTML = '<img src="' + imgSrc(POSTERS[0].img) + '" alt="فريم بصورتك" loading="lazy">' +
        '<span class="coll-b"><b>فريم بصورتك</b><i>ارفع صورتك · 20×30 بـ ' + POSTERS[0].price + ' ج.م و30×40 بـ ' + POSTERS[1].price + ' ج.م</i></span>';
      host.appendChild(a2);
    }
  }
  POSTERS[1].ar = POSTERS[1].ar.replace("%s", "\u206630×40\u2069");

  var ALL = {};
  STICKERS.forEach(function(c){ ALL["sticker:" + c.id] = c; });
  POSTERS.forEach(function(p){ ALL["poster:" + p.id] = p; });
  READY.forEach(function(r){ ALL["ready:" + r.id] = r; });
  SETS.forEach(function(st){ ALL["set:" + st.id] = st; });

  var region = null;
  function money(n){ return Math.round(n) + " " + CUR; }
  function productHref(id){ return "/sticklab/p/" + id + "/"; }
  function imgSrc(src){ return (SINGLE || PAGE || window.SL_CAT) ? "/sticklab/" + src : src; }

  /* ---------- marquee ---------- */
  var words = ["Attack on Titan", "Breaking Bad", "Valorant", "Real Madrid", "Barcelona", "Memes", "Rappers", "Gym", "Egypt", "بوسترات ببرواز"];
  var mq = document.getElementById("mq"), chunk = "";
  words.forEach(function(w){ chunk += '<span>' + w + ' <b>✦</b></span>'; });
  mq.innerHTML = chunk + chunk;

  /* ---------- order text ---------- */
  function itemLabel(it){
    if (it.t === "sticker"){
      var c = ALL["sticker:" + it.id], s = sizeById[it.s];
      return s.per ? ("ستيكرات " + c.en) : ("ستيكرات " + c.en + " · " + s.ar);
    }
    if (it.t === "ready"){
      return "بوستر " + ALL["ready:" + it.id].ar + " · " + (it.s === "s30" ? "30×40" : "20×30") + " · إطار " + (it.c === "white" ? "أبيض" : "أسود");
    }
    if (it.t === "set"){
      return ALL["set:" + it.id].ar + " · " + (it.s === "s30" ? "30×40" : "20×30");
    }
    return ALL["poster:" + it.id].ar + " · إطار " + (it.c === "white" ? "أبيض" : "أسود");
  }
  function itemQtyText(it){
    if (it.t === "poster" || it.t === "ready" || it.t === "set") return "الكمية " + it.q;
    var s = sizeById[it.s];
    if (s.per) return it.q + " ستيكرة = " + sizeById.s15.price + " + " + (s.price * Math.max(0, it.q - 15));
    return it.q + " باكدج";
  }
  function sizeTotal(size, q){
    if (size.per) return sizeById.s15.price + size.price * Math.max(0, q - 15);
    return size.price * q;
  }
  function itemPrice(it){
    var v;
    if (it.t === "sticker") v = sizeTotal(sizeById[it.s], it.q);
    else if (it.t === "ready") v = READY_PRICE[it.s === "s30" ? "s30" : "s20"] * it.q;
    else if (it.t === "set") v = setPrice(ALL["set:" + it.id], it.s === "s30" ? "s30" : "s20", it.q);
    else v = ALL["poster:" + it.id].price * it.q;
    return Math.round(v);
  }
  function itemLine(it){
    var label = itemLabel(it);
    var kind = it.t === "poster" ? " (كاستم بتصميمك)" : (it.t === "ready" ? " (تصميم جاهز)" : (it.t === "set" ? " (طقم بخصم 10%)" : ""));
    return "• " + label + kind + " · " + itemQtyText(it) + " = " + itemPrice(it) + " " + CUR;
  }
  function waLink(items, intro){
    var lines = [intro], sub = 0, poster = false;
    items.forEach(function(it){
      lines.push(itemLine(it));
      sub += itemPrice(it);
      if (it.t === "poster") poster = true;
    });
    lines.push("");
    lines.push("إجمالي المنتجات: " + money(sub));
    if (poster) lines.push("البوستر كاستم: هبعت الصورة المطلوبة على نفس الشات بعد الرسالة دي.");
    if (region){
      lines.push("الشحن: " + money(region.fee) + " (" + region.ar + ")");
      lines.push("الإجمالي مع الشحن: " + money(sub + region.fee));
    } else {
      lines.push("الشحن: حسب المنطقة (هحدد منطقتي معاك)");
    }
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  var INTRO_ONE = "أهلاً ستيك لاب، عايز أطلب:";
  var INTRO_CART = "أهلاً ستيك لاب، عايز أطلب الأوردر ده:";

  /* ---------- sticker card ---------- */
  function stickerCard(c, href){
    var el = document.createElement("article");
    el.className = "card reveal";
    el.setAttribute("data-search", (c.en + " " + c.ar + " ستيكرات").toLowerCase());
    if (href) el.setAttribute("data-href", href);
    el.innerHTML =
      '<div class="media"><img src="' + imgSrc(c.img) + '" alt="' + c.alt + '" loading="lazy">' +
        '<button class="zoom" type="button" aria-label="كبّر صورة الشيت">⤢</button></div>' +
      '<div class="body">' +
        '<div class="name"><h3 class="serif">' + c.en + '</h3><p class="ar">ستيكرات ' + c.ar + '</p></div>' +
        '<div class="sizes" role="group" aria-label="حجم الباكدج">' +
          SIZES.map(function(s){
            return '<button type="button" data-size="' + s.id + '" aria-pressed="false"><b>' + s.short +
              '</b>' + s.price + (s.per ? ' ج.م للزيادة' : ' ج.م') + '</button>';
          }).join('') +
        '</div>' +
        '<p class="rand-card">متوسط مقاس الستيكرة 5×5 سم.</p>' +
        '<div class="qty">' +
          '<button type="button" data-d="-1" aria-label="قلل الكمية">−</button>' +
          '<span class="val" data-qty>1</span>' +
          '<input class="qin" data-qin type="number" min="16" step="1" inputmode="numeric" aria-label="عدد الستيكرات" hidden>' +
          '<button type="button" data-d="1" aria-label="زود الكمية">+</button>' +
          '<span class="tot" data-tot></span>' +
        '</div>' +
        '<p class="calc" data-calc></p>' +
        '<div class="acts2">' +
          '<button class="btn solid sm" type="button" data-buy>اطلب دلوقتي</button>' +
          '<button class="add" type="button" data-add>ضيف للسلة</button>' +
        '</div>' +
      '</div>';

    var size = SIZES[0], q = size.min;
    var qtyEl = el.querySelector("[data-qty]");
    var qin = el.querySelector("[data-qin]");
    var calcEl = el.querySelector("[data-calc]");
    var totEl = el.querySelector("[data-tot]");

    function item(){ return {t:"sticker", id:c.id, s:size.id, q:q}; }
    function paint(){
      var per = !!size.per;
      qtyEl.hidden = per;
      qin.hidden = !per;
      if (per) qin.value = q; else qtyEl.textContent = q;
      var tot = sizeTotal(size, q);
      totEl.textContent = money(tot);
      if (per){
        var extra = size.price * Math.max(0, q - 15);
        calcEl.innerHTML = '15 ستيكرة = ' + sizeById.s15.price + ' ' + CUR + ' · كل ستيكرة زيادة ' + size.price + ' ' + CUR +
          '<br>' + sizeById.s15.price + ' + ' + extra + ' = ' + money(tot);
      } else if (q > 1){
        calcEl.textContent = q + ' باكدج × ' + size.price + ' ' + CUR + ' = ' + money(tot);
      } else {
        calcEl.textContent = '';
      }
      el.querySelectorAll("[data-size]").forEach(function(b){
        b.setAttribute("aria-pressed", String(b.getAttribute("data-size") === size.id));
      });
    }
    el.querySelectorAll("[data-size]").forEach(function(b){
      b.addEventListener("click", function(){
        size = sizeById[b.getAttribute("data-size")];
        q = size.per ? 16 : 1;
        paint();
      });
    });
    qin.addEventListener("input", function(){
      var v = parseInt(qin.value, 10);
      if (!isNaN(v) && v >= size.min){ q = v; paint(); }
    });
    qin.addEventListener("change", function(){
      var v = parseInt(qin.value, 10);
      if (isNaN(v) || v < size.min) v = size.min;
      q = v; paint();
    });
    el.querySelectorAll("[data-d]").forEach(function(b){
      b.addEventListener("click", function(){
        q = Math.max(size.min, q + parseInt(b.getAttribute("data-d"), 10));
        paint();
      });
    });
    el.querySelector("[data-add]").addEventListener("click", function(){ addToCart(item()); });
    el.querySelector("[data-buy]").addEventListener("click", function(){ addToCart(item()); openCheckout(); });
    el.querySelector(".media").addEventListener("click", function(e){
      if (e.target.closest(".zoom")){ openViewer(imgSrc(c.img), "ستيكرات " + c.ar); return; }
      var h = el.getAttribute("data-href");
      if (h){ location.href = h; return; }
      openViewer(imgSrc(c.img), "ستيكرات " + c.ar);
    });
    paint();
    return el;
  }

  /* ---------- poster card ---------- */
  function posterCard(p, href){
    var el = document.createElement("article");
    el.className = "card reveal";
    el.setAttribute("data-search", (p.ar + " " + p.en + " فريم").toLowerCase());
    if (href) el.setAttribute("data-href", href);
    el.innerHTML =
      '<div class="media"><img src="' + imgSrc(p.img) + '" alt="' + p.alt + '" loading="lazy"><span class="tag">بتصميمك</span>' +
        '<button class="zoom" type="button" aria-label="كبّر صورة الفريم">⤢</button></div>' +
      '<div class="body">' +
        '<div class="name"><h3>' + p.ar + '</h3><p class="en">' + p.en + '</p></div>' +
        '<div class="price">' + p.price + ' ' + CUR + '</div>' +
        '<p class="note"><b>بتصميمك أنت.</b> طباعة ديجيتال بأعلى دقة على ورق Premium بيستحمل الخدش، وبرواز خشب نضيف بتشطيب بسيط. بترفع صورتك في نافذة الطلب.</p>' +
        '<div class="colors" role="group" aria-label="لون الفريم">' +
          '<span class="clabel">اللون</span>' +
          '<button type="button" data-color="black" aria-pressed="true"><i class="sw sw-b"></i>أسود</button>' +
          '<button type="button" data-color="white" aria-pressed="false"><i class="sw sw-w"></i>أبيض</button>' +
        '</div>' +
        '<div class="qty">' +
          '<button type="button" data-d="-1" aria-label="قلل الكمية">−</button>' +
          '<span class="val" data-qty>1</span>' +
          '<button type="button" data-d="1" aria-label="زود الكمية">+</button>' +
          '<span class="tot" data-tot>' + money(p.price) + '</span>' +
        '</div>' +
        '<div class="acts2">' +
          '<button class="btn solid sm" type="button" data-buy>اطلب دلوقتي</button>' +
          '<button class="add" type="button" data-add>ضيف للسلة</button>' +
        '</div>' +
      '</div>';

    var q = 1, color = "black";
    var qtyEl = el.querySelector("[data-qty]");
    var totEl = el.querySelector("[data-tot]");
    function item(){ return {t:"poster", id:p.id, q:q, c:color}; }
    function paint(){
      qtyEl.textContent = q;
      totEl.textContent = money(p.price * q);
    }
    el.querySelectorAll("[data-d]").forEach(function(b){
      b.addEventListener("click", function(){
        q = Math.max(1, q + parseInt(b.getAttribute("data-d"), 10));
        paint();
      });
    });
    el.querySelectorAll("[data-color]").forEach(function(b){
      b.addEventListener("click", function(){
        color = b.getAttribute("data-color");
        el.querySelectorAll("[data-color]").forEach(function(x){
          x.setAttribute("aria-pressed", String(x === b));
        });
      });
    });
    el.querySelector("[data-add]").addEventListener("click", function(){ addToCart(item()); });
    el.querySelector("[data-buy]").addEventListener("click", function(){ addToCart(item()); openCheckout(); });
    el.querySelector(".media").addEventListener("click", function(e){
      if (e.target.closest(".zoom")){ openViewer(imgSrc(p.img), p.ar); return; }
      var h = el.getAttribute("data-href");
      if (h){ location.href = h; return; }
      openViewer(imgSrc(p.img), p.ar);
    });
    paint();
    return el;
  }


  /* ---------- ready poster card ---------- */
  function readyCard(r, href){
    var el = document.createElement("article");
    el.className = "card reveal ready";
    el.setAttribute("data-search", (r.ar + " " + r.en + " بوستر " + ({football:"كورة", cars:"عربيات", mood:"فني موود", movies:"افلام مسلسلات فيلم", pink:"بينك بمبي وردي"}[(r.cat)] || "")).toLowerCase());
    if (href) el.setAttribute("data-href", href);
    el.innerHTML =
      '<div class="media"><img src="' + imgSrc(r.img) + '" alt="' + r.alt + '" loading="lazy"><span class="tag">تصميم جاهز</span>' +
        '<button class="zoom" type="button" aria-label="كبّر صورة البوستر">⤢</button></div>' +
      '<div class="body">' +
        '<div class="name"><h3 class="serif">' + r.en + '</h3><p class="ar">' + r.ar + '</p></div>' +
        '<div class="sizes" role="group" aria-label="مقاس البوستر">' +
          '<button type="button" data-rsize="s20" aria-pressed="true"><b>20×30</b>' + READY_PRICE.s20 + ' ج.م</button>' +
          '<button type="button" data-rsize="s30" aria-pressed="false"><b>30×40</b>' + READY_PRICE.s30 + ' ج.م</button>' +
        '</div>' +
        '<div class="colors" role="group" aria-label="لون الفريم">' +
          '<span class="clabel">اللون</span>' +
          '<button type="button" data-color="black" aria-pressed="true"><i class="sw sw-b"></i>أسود</button>' +
          '<button type="button" data-color="white" aria-pressed="false"><i class="sw sw-w"></i>أبيض</button>' +
        '</div>' +
        '<p class="rand-card">بوستر مطبوع وراكب في برواز خشب، جاهز للتعليق.</p>' +
        '<div class="qty">' +
          '<button type="button" data-d="-1" aria-label="قلل الكمية">−</button>' +
          '<span class="val" data-qty>1</span>' +
          '<button type="button" data-d="1" aria-label="زود الكمية">+</button>' +
          '<span class="tot" data-tot>' + money(READY_PRICE.s20) + '</span>' +
        '</div>' +
        '<div class="acts2">' +
          '<button class="btn solid sm" type="button" data-buy>اطلب دلوقتي</button>' +
          '<button class="add" type="button" data-add>ضيف للسلة</button>' +
        '</div>' +
      '</div>';

    var size = "s20", q = 1, color = "black";
    var qtyEl = el.querySelector("[data-qty]");
    var totEl = el.querySelector("[data-tot]");
    function item(){ return {t:"ready", id:r.id, s:size, q:q, c:color}; }
    function paint(){
      qtyEl.textContent = q;
      totEl.textContent = money(READY_PRICE[size] * q);
      el.querySelectorAll("[data-rsize]").forEach(function(b){
        b.setAttribute("aria-pressed", String(b.getAttribute("data-rsize") === size));
      });
    }
    el.querySelectorAll("[data-rsize]").forEach(function(b){
      b.addEventListener("click", function(){ size = b.getAttribute("data-rsize"); paint(); });
    });
    el.querySelectorAll("[data-color]").forEach(function(b){
      b.addEventListener("click", function(){
        color = b.getAttribute("data-color");
        el.querySelectorAll("[data-color]").forEach(function(x){
          x.setAttribute("aria-pressed", String(x === b));
        });
      });
    });
    el.querySelectorAll("[data-d]").forEach(function(b){
      b.addEventListener("click", function(){
        q = Math.max(1, q + parseInt(b.getAttribute("data-d"), 10));
        paint();
      });
    });
    el.querySelector("[data-add]").addEventListener("click", function(){ addToCart(item()); });
    el.querySelector("[data-buy]").addEventListener("click", function(){ addToCart(item()); openCheckout(); });
    el.querySelector(".media").addEventListener("click", function(e){
      if (e.target.closest(".zoom")){ openViewer(imgSrc(r.img), r.ar); return; }
      var h = el.getAttribute("data-href");
      if (h){ location.href = h; return; }
      openViewer(imgSrc(r.img), r.ar);
    });
    paint();
    return el;
  }


  /* ---------- bundle set card ---------- */
  function setCard(st, href){
    var el = document.createElement("article");
    el.className = "card set-card reveal";
    el.setAttribute("data-search", (st.ar + " " + st.en + " طقم").toLowerCase());
    if (href) el.setAttribute("data-href", href);
    el.innerHTML =
      '<div class="media"><img src="' + imgSrc(st.img) + '" alt="' + st.alt + '" loading="lazy"><span class="tag off">طقم · خصم 10%</span>' +
        '<button class="zoom" type="button" aria-label="كبّر صورة الطقم">⤢</button></div>' +
      '<div class="body">' +
        '<div class="name"><h3 class="serif">' + st.en + '</h3><p class="ar">' + st.ar + '</p></div>' +
        '<div class="sizes" role="group" aria-label="مقاس الطقم">' +
          '<button type="button" data-ssize="s20" aria-pressed="true"><b>20×30</b>' + setPrice(st, "s20") + ' ج.م</button>' +
          '<button type="button" data-ssize="s30" aria-pressed="false"><b>30×40</b>' + setPrice(st, "s30") + ' ج.م</button>' +
        '</div>' +
        '<p class="was"><s>' + setFull(st, "s20") + ' ج.م</s> للطقم كامل بدل التلاتة لوحدهم</p>' +
        '<div class="qty">' +
          '<button type="button" data-d="-1" aria-label="قلل الكمية">−</button>' +
          '<span class="val" data-qty>1</span>' +
          '<button type="button" data-d="1" aria-label="زود الكمية">+</button>' +
          '<span class="tot" data-tot>' + money(setPrice(st, "s20")) + '</span>' +
        '</div>' +
        '<div class="acts2">' +
          '<button class="btn solid sm" type="button" data-buy>اطلب دلوقتي</button>' +
          '<button class="add" type="button" data-add>ضيف للسلة</button>' +
        '</div>' +
      '</div>';
    var size = "s20", q = 1;
    var qtyEl = el.querySelector("[data-qty]"), totEl = el.querySelector("[data-tot]");
    var wasEl = el.querySelector(".was s");
    function item(){ return {t:"set", id:st.id, s:size, q:q}; }
    function paint(){
      qtyEl.textContent = q;
      totEl.textContent = money(setPrice(st, size, q));
      wasEl.textContent = setFull(st, size, q) + " ج.م";
      el.querySelectorAll("[data-ssize]").forEach(function(b){
        b.setAttribute("aria-pressed", String(b.getAttribute("data-ssize") === size));
      });
    }
    el.querySelectorAll("[data-ssize]").forEach(function(b){
      b.addEventListener("click", function(){ size = b.getAttribute("data-ssize"); paint(); });
    });
    el.querySelectorAll("[data-d]").forEach(function(b){
      b.addEventListener("click", function(){ q = Math.max(1, q + parseInt(b.getAttribute("data-d"), 10)); paint(); });
    });
    el.querySelector("[data-add]").addEventListener("click", function(){ addToCart(item()); });
    el.querySelector("[data-buy]").addEventListener("click", function(){ addToCart(item()); openCheckout(); });
    el.querySelector(".media").addEventListener("click", function(e){
      if (e.target.closest(".zoom")){ openViewer(imgSrc(st.img), st.ar); return; }
      var h = el.getAttribute("data-href");
      if (h){ location.href = h; return; }
      openViewer(imgSrc(st.img), st.ar);
    });
    paint();
    return el;
  }

  /* ---------- image viewer ---------- */
  function openViewer(src, caption){
    var v = document.getElementById("viewer");
    if (!v) return;
    var img = v.querySelector("img");
    img.src = src;
    img.alt = caption;
    v.querySelector(".vcap").textContent = caption;
    v.classList.add("on");
    document.body.style.overflow = "hidden";
  }
  function closeViewer(){
    var v = document.getElementById("viewer");
    if (!v) return;
    v.classList.remove("on");
    document.body.style.overflow = "";
    var img = v.querySelector("img");
    if (img) img.removeAttribute("src");
  }
  document.addEventListener("click", function(e){
    var v = document.getElementById("viewer");
    if (!v || !v.classList.contains("on")) return;
    if (e.target === v || (e.target.closest && e.target.closest(".vclose"))) closeViewer();
  });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeViewer(); });

  /* ---------- shipping ---------- */
  var shipGrid = document.getElementById("shipGrid");
  var shipPick = document.getElementById("shipPick");
  var regionSel = document.getElementById("regionSel");

  REGIONS.forEach(function(r){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "region reveal";
    b.setAttribute("data-region", r.id);
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = '<span class="r-name">' + r.ar + '</span><span class="r-fee">' + r.fee +
                  '<small>' + CUR + '</small></span>';
    b.addEventListener("click", function(){ setRegion(r.id); });
    shipGrid.appendChild(b);

    var o = document.createElement("option");
    o.value = r.id;
    o.textContent = r.ar + " · " + money(r.fee);
    regionSel.appendChild(o);
  });

  function setRegion(id){
    region = REGIONS.filter(function(r){ return r.id === id; })[0] || null;
    shipGrid.querySelectorAll("[data-region]").forEach(function(b){
      b.setAttribute("aria-pressed", String(!!region && b.getAttribute("data-region") === region.id));
    });
    regionSel.value = region ? region.id : "";
    shipPick.innerHTML = region
      ? 'الشحن لمنطقتك: <b>' + money(region.fee) + '</b> · ' + region.ar
      : 'لسه مختارتش منطقة. اختار من فوق، أو من جوه السلة، والشحن هيتحسب في نافذة الطلب.';
    repaintAll();
  }
  regionSel.addEventListener("change", function(){ setRegion(regionSel.value); });

  /* لينك صفحة المنتج، بيتحط في رسالة الواتساب */
  function itemUrl(it){
    if (it.t === "ready" || it.t === "sticker" || it.t === "poster") return STORE_URL + "/p/" + it.id + "/";
    if (it.t === "set"){ var st = ALL["set:" + it.id]; return STORE_URL + "/pc/" + (st && st.cat ? st.cat : "football") + "/"; }
    return STORE_URL;
  }
  /* يفتح واتساب برسالة جاهزة، ويرجّع اللينك (للتست) */
  function waSend(text){
    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
    return url;
  }
  /* اطلب دلوقتي من كارت أو من صفحة المنتج: يفتح واتساب بالتصميم والمقاس والسعر */
  /* لينك استفسار على واتساب: للتواصل بس، مش طريق للأوردر */
  function waAsk(text){
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  /* ---------- cart ---------- */
  var cart = [];
  var bar = document.getElementById("cartbar");
  var drawer = document.getElementById("drawer");
  var countEl = document.getElementById("cartCount");
  var totalEl = document.getElementById("cartTotal");
  var sumEl = document.getElementById("cartSum");
  var shipEl = document.getElementById("cartShip");
  var grandEl = document.getElementById("cartGrand");
  var discRowEl = document.getElementById("cartDiscRow");
  var discEl = document.getElementById("cartDisc");
  var discCodeEl = document.getElementById("cartDiscCode");
  var linesEl = document.getElementById("cartLines");
  var imgNote = document.getElementById("imgNote");

  function key(it){ return it.t + ":" + it.id + (it.s ? ":" + it.s : ""); }
  function subtotal(){ return cart.reduce(function(s, it){ return s + itemPrice(it); }, 0); }
  function pieces(){ return cart.reduce(function(s, it){ return s + it.q; }, 0); }

  function addToCart(it){
    var k = key(it);
    var found = cart.filter(function(x){ return key(x) === k; })[0];
    if (found) found.q += it.q; else cart.push({t:it.t, id:it.id, s:it.s, q:it.q, c:it.c || "black"});
    repaintAll();
    bar.classList.add("on");
    bar.setAttribute("aria-hidden", "false");
    document.body.style.paddingBottom = "78px";
  }

  var STORE_KEY = "sticklab.cart.v1";
  function saveCart(){
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        cart: cart.map(function(it){ return {t: it.t, id: it.id, s: it.s, q: it.q, c: it.c || "black"}; }),
        region: region ? region.id : ""
      }));
    } catch (e) {}
  }
  function loadCart(){
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return "";
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.cart)) return "";
      var clean = data.cart.filter(function(it){
        if (!it || !it.t) return false;
        if (it.t === "sticker") return !!(ALL["sticker:" + it.id] && sizeById[it.s]);
        if (it.t === "poster") return !!ALL["poster:" + it.id];
        if (it.t === "ready") return !!ALL["ready:" + it.id];
        if (it.t === "set") return !!ALL["set:" + it.id];
        return false;
      }).map(function(it){
        return {t: it.t, id: it.id, s: it.s, q: Math.max(1, parseInt(it.q, 10) || 1), c: it.c === "white" ? "white" : "black"};
      });
      if (clean.length) cart = clean;
      return data.region && REGIONS.filter(function(r){ return r.id === data.region; })[0] ? data.region : "";
    } catch (e) { return ""; }
  }
  function repaintAll(){
    renderUploads();
    var coSumEl = document.getElementById("coSum");
    if (coSumEl) coSumEl.innerHTML = summaryHTML();
    var sub = subtotal(), n = pieces(), disc = discount(), fee = shipFee(), freeNow = freeShip();
    countEl.textContent = n ? (n + " قطعة في السلة") : "السلة فاضية";
    totalEl.textContent = money(sub);
    sumEl.textContent = money(sub);
    shipEl.textContent = freeNow ? "مجاناً" : (region ? money(fee) : "حسب المنطقة");
    var prog = document.getElementById("cartShipProg");
    if (prog){
      var left = FREE_SHIP - sub;
      prog.hidden = !cart.length;
      prog.classList.toggle("on", left <= 0);
      prog.innerHTML = left > 0
        ? 'باقي لك <b>' + money(left) + '</b> على الشحن المجاني'
        : 'مبروك، الشحن المجاني اتفعل';
    }
    if (discRowEl){
      discRowEl.hidden = disc <= 0;
      discEl.textContent = "− " + money(disc);
      discCodeEl.textContent = couponCode;
    }
    grandEl.textContent = money(sub - disc + fee);
    imgNote.hidden = !cart.some(function(it){ return it.t === "poster"; });
    var startBtn = document.getElementById("startCheckout");
    if (startBtn){ startBtn.disabled = !cart.length; startBtn.setAttribute("aria-disabled", String(!cart.length)); }
    var clearBtn = document.getElementById("clearCart");
    if (clearBtn) clearBtn.hidden = !cart.length;
    saveCart();
    if (!cart.length){
      linesEl.innerHTML = '<p class="empty">لسه مفيش حاجة في السلة. اختار منتج من فوق واضغط «ضيف للسلة».</p>';
      bar.classList.remove("on");
      bar.setAttribute("aria-hidden", "true");
      document.body.style.paddingBottom = "";
      return;
    }
    linesEl.innerHTML = cart.map(function(it, i){
      var label = itemLabel(it);
      var meta = it.t === "poster"
        ? "كاستم · " + itemQtyText(it) + ' · <span class="need">محتاج صورة</span>'
        : itemQtyText(it);
      return '<div class="line">' +
        '<div class="l"><b>' + label + '</b><span>' + meta + '</span>' +
          '<button class="x" type="button" data-rm="' + i + '" aria-label="شيل من السلة" title="شيل من السلة">' +
            '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' +
            '<span>شيل من السلة</span></button></div>' +
        '<div class="r">' +
          '<div class="q"><button type="button" data-m="' + i + '" data-d="-1" aria-label="قلل">−</button>' +
            '<span>' + it.q + '</span>' +
            '<button type="button" data-m="' + i + '" data-d="1" aria-label="زود">+</button></div>' +
          '<span class="p">' + money(itemPrice(it)) + '</span>' +
        '</div></div>';
    }).join("");
    linesEl.querySelectorAll("[data-m]").forEach(function(b){
      b.addEventListener("click", function(){
        var i = parseInt(b.getAttribute("data-m"), 10);
        var it = cart[i];
        var min = it.t === "sticker" ? sizeById[it.s].min : 1;
        it.q = Math.max(min, it.q + parseInt(b.getAttribute("data-d"), 10));
        repaintAll();
      });
    });
    linesEl.querySelectorAll("[data-rm]").forEach(function(b){
      b.addEventListener("click", function(){
        cart.splice(parseInt(b.getAttribute("data-rm"), 10), 1);
        repaintAll();
      });
    });
  }

  function closeDrawer(){ drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); }
  document.getElementById("startCheckout").addEventListener("click", function(){
    closeDrawer(); openCheckout();
  });
  document.getElementById("openCart").addEventListener("click", function(){
    repaintAll();
    drawer.classList.add("on"); drawer.setAttribute("aria-hidden", "false");
  });
  document.getElementById("closeCart").addEventListener("click", closeDrawer);
  drawer.addEventListener("click", function(e){ if (e.target === drawer) closeDrawer(); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeDrawer(); });

  /* ---------- render ---------- */
  var gs = document.getElementById("gridStickers"), gp = document.getElementById("gridPosters");

  var FRAME_DESC = "بصورتك أنت: طباعة ديجيتال بأعلى دقة على ورق Premium بيستحمل الخدش والاستخدام مع الوقت، وبرواز خشب نضيف بتشطيب بسيط وشيك. بترفع صورتك في نافذة الطلب، وبنطبعها ونركبها قبل ما توصلك.";
  var READY_DESC = "بوسترات بتصميمات جاهزة: طباعة ديجيتال بأعلى دقة على ورق Premium، وبرواز خشب نضيف بتشطيب بسيط وشيك. المقاسين 20×30 بـ 220 ج.م و30×40 بـ 300 ج.م، والبوستر بيوصلك مطبوع وراكب وجاهز للتعليق.";
  var PREMIUM = "بجودة Premium: طباعة نضيفة وحروف حادة، وفوق كل ستيكرة طبقة بتحميها من الماية والخدش ومن إنها تتقطع. بتتشال وتسيب المكان نضيف من غير لزق أو أثر، على اللابتوب أو الموبايل. متوسط مقاس الستيكرة 5×5 سم، واللي جوه الباكدج بيتختار من المجموعة.";
  function premiumDesc(ar){ return "ستيكرات " + ar + " " + PREMIUM; }
  function setHeader(num, title, text){
    var sec = document.querySelector(SINGLE && (SINGLE.t === "poster" || SINGLE.t === "ready") ? "#frames .sec-h" : "#stickers .sec-h");
    if (!sec) return;
    var n = sec.querySelector(".num"); if (n) n.textContent = num;
    var h = sec.querySelector("h2");
    if (h){
      var h1 = document.createElement("h1");
      h1.className = h.className;
      h1.textContent = title;
      h.replaceWith(h1);
    }
    var p = sec.querySelector("p"); if (p) p.textContent = text;
  }
  function pvSetup(el, desc, back){
    el.classList.add("pv-card");
    document.querySelectorAll("#frames .sec-h, #stickers .sec-h").forEach(function(x){ x.hidden = true; });
    var bl = document.querySelector(".backlink"); if (bl) bl.hidden = true;
    var body = el.querySelector(".body");
    if (body && desc){
      var d = document.createElement("p");
      d.className = "pv-desc"; d.textContent = desc;
      body.appendChild(d);
    }
    if (body && back){
      var a = document.createElement("a");
      a.className = "pv-back"; a.href = back.href; a.textContent = back.text;
      body.appendChild(a);
    }
    return el;
  }
  function renderRelated(){
    var host = document.getElementById("gridRelated"), sec = document.getElementById("related");
    if (!host || !sec || !SINGLE) return;
    var pool = [];
    if (SINGLE.t === "sticker"){
      STICKERS.forEach(function(c){ if (c.id !== SINGLE.id) pool.push({t:"sticker", o:c}); });
    } else if (SINGLE.t === "ready"){
      READY.forEach(function(r){ if (r.id !== SINGLE.id) pool.push({t:"ready", o:r}); });
      POSTERS.forEach(function(p){ pool.push({t:"poster", o:p}); });
    } else {
      POSTERS.forEach(function(p){ if (p.id !== SINGLE.id) pool.push({t:"poster", o:p}); });
      READY.forEach(function(r){ pool.push({t:"ready", o:r}); });
      STICKERS.forEach(function(c){ pool.push({t:"sticker", o:c}); });
    }
    var step = Math.max(1, Math.floor(pool.length / 4)), picks = [];
    for (var i = 0; i < pool.length && picks.length < 4; i += step) picks.push(pool[i]);
    picks.forEach(function(it){
      var card = it.t === "sticker" ? stickerCard(it.o, productHref(it.o.id)) : (it.t === "ready" ? readyCard(it.o, productHref(it.o.id)) : posterCard(it.o, productHref(it.o.id)));
      host.appendChild(card);
    });
    sec.hidden = false;
  }

  if (SINGLE){
    /* keep exactly one h1 on product pages */
    (function(){ var hh=document.querySelector(".hero h1"); if(hh){ var d=document.createElement("div"); d.className=hh.className; d.innerHTML=hh.innerHTML; hh.replaceWith(d); } })();
    document.body.classList.add("single");
    var shopWrap = document.querySelector("#shop .wrap");
    if (shopWrap && !document.querySelector(".backlink")){
      var back = document.createElement("a");
      back.className = "backlink";
      back.href = "/sticklab/";
      back.textContent = "→ كل المنتجات";
      shopWrap.insertBefore(back, shopWrap.firstChild);
    }
    if (SINGLE.t === "ready" && ALL["ready:" + SINGLE.id]){
      var rr = ALL["ready:" + SINGLE.id];
      var catO = READY_CATS.filter(function(c){ return c.id === rr.cat; })[0];
      var rcEl = pvSetup(readyCard(rr), READY_DESC, {href:"/sticklab/pc/" + rr.cat + "/", text:"→ كل تصميمات " + (catO ? catO.name : "")});
      gp.parentNode.appendChild(rcEl); gp.hidden = true;
      document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("on", v.id === "frames"); });
      var stx = document.getElementById("stickers"); if (stx) stx.hidden = true;
      var rs = document.getElementById("readySec"); if (rs) rs.hidden = true;
      var cats = document.getElementById("catLinks"); if (cats) cats.hidden = true;
      var cwp = document.getElementById("collWrap"); if (cwp) cwp.hidden = true;
      setHeader("READY POSTER", rr.en, READY_DESC);
    } else if (SINGLE.t === "sticker" && ALL["sticker:" + SINGLE.id]){
      var sc = ALL["sticker:" + SINGLE.id];
      var scEl = pvSetup(stickerCard(sc), premiumDesc(sc.ar) + " اختار حجم الباكدج والسعر بيتحسب على طول.", {href:"/sticklab/", text:"→ كل مجموعات الستيكرات"});
      gs.parentNode.appendChild(scEl); gs.hidden = true;
      var fr = document.getElementById("frames"); if (fr) fr.hidden = true;
      setHeader("STICKER COLLECTION", sc.en, premiumDesc(sc.ar) + " اختار حجم الباكدج والسعر بيتحسب على طول.");
    } else if (SINGLE.t === "poster" && ALL["poster:" + SINGLE.id]){
      var sp = ALL["poster:" + SINGLE.id];
      var spEl = pvSetup(posterCard(sp), FRAME_DESC, {href:"/sticklab/frames/", text:"→ كل الفريمات"});
      gp.parentNode.appendChild(spEl); gp.hidden = true;
      document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("on", v.id === "frames"); });
      var st = document.getElementById("stickers"); if (st) st.hidden = true;
      setHeader("FRAME", sp.ar, FRAME_DESC);
    }
    /* sticky order bar: mirrors the card's total, appears once the card buttons scroll away */
    (function(){
      var card = document.querySelector(".pv-card") || document.querySelector("#gridStickers .card, #gridPosters .card");
      if (!card) return;
      var nameEl = card.querySelector(".name h3");
      var subEl = card.querySelector(".name .ar");
      var bar = document.createElement("div");
      bar.className = "stickybar";
      bar.innerHTML = '<div class="sb-info"><b></b><span class="sb-sub"></span></div><span class="sb-tot"></span>' +
        '<button class="btn solid sm" type="button">اطلب دلوقتي</button>';
      bar.querySelector(".sb-info b").textContent = nameEl ? nameEl.textContent : "";
      bar.querySelector(".sb-sub").textContent = subEl ? subEl.textContent : "";
      document.body.appendChild(bar);
      var tot = bar.querySelector(".sb-tot");
      function sync(){
        var t = card.querySelector("[data-tot]");
        tot.textContent = t ? t.textContent : "";
      }
      sync();
      new MutationObserver(sync).observe(card, {subtree:true, childList:true, characterData:true});
      bar.querySelector("button").addEventListener("click", function(){
        var b = card.querySelector("[data-buy]");
        if (b) b.click();
      });
      var img = card.querySelector(".media img");
      if (img){ img.loading = "eager"; img.setAttribute("fetchpriority","high"); }
      var acts = card.querySelector(".acts2");
      var order = document.getElementById("order");
      var ticking = false;
      function paint(){
        ticking = false;
        if (!acts) return;
        var past = acts.getBoundingClientRect().bottom < -8;
        var inOrder = false;
        if (order){
          var r = order.getBoundingClientRect();
          inOrder = r.top < window.innerHeight * 0.55 && r.bottom > 0;
        }
        var on = past && !inOrder;
        bar.classList.toggle("show", on);
        document.body.classList.toggle("hasbar", on);
      }
      function onScroll(){ if (!ticking){ ticking = true; requestAnimationFrame(paint); } }
      window.addEventListener("scroll", onScroll, {passive:true});
      window.addEventListener("resize", onScroll, {passive:true});
      paint();
    })();
    renderRelated();
  } else if (window.SL_CAT){
    var CAT = READY_CATS.filter(function(c){ return c.id === window.SL_CAT.id; })[0] || READY_CATS[0];
    document.body.classList.add("single", "cat");
    document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("on", v.id === "frames"); });
    var sv = document.getElementById("stickers"); if (sv) sv.hidden = true;
    var rsec = document.getElementById("readySec"); if (rsec) rsec.hidden = true;
    var chc = document.getElementById("framesChooser"); if (chc) chc.hidden = true;
    var cwc = document.getElementById("collWrap"); if (cwc) cwc.hidden = true;
    var sh = document.querySelector("#frames .sec-h");
    if (sh){
      var num = sh.querySelector(".num"); if (num) num.textContent = "READY POSTERS";
      var h2 = sh.querySelector("h2");
      if (h2){ var hh = document.createElement("h1"); hh.className = h2.className; hh.textContent = CAT.name; h2.replaceWith(hh); }
      var pp = sh.querySelector("p");
      if (pp) pp.textContent = "بوسترات " + CAT.ar + " بتصميمات جاهزة، من غير ما ترفع صورة. 20×30 بـ " + READY_PRICE.s20 + " ج.م و30×40 بـ " + READY_PRICE.s30 + " ج.م، مطبوعة ومركبة في برواز خشب، والشحن لكل محافظات مصر.";
    }
    var wrap = document.querySelector("#frames .wrap") || document.querySelector("#frames");
    if (wrap && !document.querySelector(".backlink")){
      var bl = document.createElement("a");
      bl.className = "backlink"; bl.href = "/sticklab/"; bl.textContent = "→ كل المنتجات";
      wrap.insertBefore(bl, wrap.firstChild);
    }
    SETS.filter(function(st){ return st.cat === CAT.id; }).forEach(function(st){ gp.appendChild(setCard(st)); });
    READY.filter(function(r){ return r.cat === CAT.id; }).forEach(function(r){ gp.appendChild(readyCard(r, productHref(r.id))); });
    var cta = document.createElement("div");
    cta.className = "cat-cta";
    cta.innerHTML = '<p>عايز صورتك أنت على البوستر؟</p><a class="btn solid" href="/sticklab/#frames">اعمل فريم بتصميمك · من ' + POSTERS[0].price + ' ' + CUR + '</a>';
    var host = gp.parentNode || gp;
    host.appendChild(cta);
  } else if (PAGE === "custom" || PAGE === "ready"){
    document.body.classList.add("single", "cat");
    document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("on", v.id === "frames"); });
    var sv2 = document.getElementById("stickers"); if (sv2) sv2.hidden = true;
    var ch2 = document.getElementById("framesChooser"); if (ch2) ch2.hidden = true;
    var cw2 = document.getElementById("collWrap"); if (cw2) cw2.hidden = true;
    var sh2 = document.querySelector("#frames .sec-h");
    var wrap2 = document.querySelector("#frames .wrap") || document.querySelector("#frames");
    if (wrap2 && !document.querySelector(".backlink")){
      var bl2 = document.createElement("a");
      bl2.className = "backlink"; bl2.href = "/sticklab/#frames"; bl2.textContent = "→ الفريمات";
      wrap2.insertBefore(bl2, wrap2.firstChild);
    }
    function setFramesHead(kicker, title, text){
      if (!sh2) return;
      var n2 = sh2.querySelector(".num"); if (n2) n2.textContent = kicker;
      var h2e = sh2.querySelector("h2");
      if (h2e){ var hh2 = document.createElement("h1"); hh2.className = h2e.className; hh2.textContent = title; h2e.replaceWith(hh2); }
      var p2 = sh2.querySelector("p"); if (p2) p2.textContent = text;
    }
    if (PAGE === "custom"){
      var rs3 = document.getElementById("readySec"); if (rs3) rs3.hidden = true;
      var cl3 = document.getElementById("catLinks"); if (cl3) cl3.hidden = true;
      setFramesHead("CUSTOM FRAMES", "فريمات بصورتك", FRAME_DESC);
      POSTERS.forEach(function(p){ gp.appendChild(posterCard(p, productHref(p.id))); });
      var ctaC = document.createElement("div");
      ctaC.className = "cat-cta";
      ctaC.innerHTML = '<p>أو اختار من التصميمات الجاهزة، من غير ما ترفع صورة.</p><a class="btn solid" href="/sticklab/ready/">شوف البوسترات الجاهزة · من ' + READY_PRICE.s20 + ' ' + CUR + '</a>';
      (gp.parentNode || gp).appendChild(ctaC);
    } else {
      var gpc = document.getElementById("gridPosters"); if (gpc) gpc.hidden = true;
      setFramesHead("READY POSTERS", "بوسترات بتصميمات جاهزة", READY_DESC);
      var clr = document.getElementById("catLinks");
      if (clr) clr.className = "coll-grid";
      buildColls(clr, false);
      var grr = document.getElementById("gridReady");
      if (grr) READY.slice().sort(function(a,b){ return catRank(a.cat) - catRank(b.cat); })
        .forEach(function(r){ grr.appendChild(readyCard(r, productHref(r.id))); });
      var ctaR = document.createElement("div");
      ctaR.className = "cat-cta";
      ctaR.innerHTML = '<p>عايز صورتك أنت على البوستر؟</p><a class="btn solid" href="/sticklab/frames/">اعمل فريم بتصميمك · من ' + POSTERS[0].price + ' ' + CUR + '</a>';
      var hostR = document.getElementById("readySec") || grr;
      if (hostR) hostR.appendChild(ctaR);
    }
  } else {
    STICKERS.forEach(function(c){ gs.appendChild(stickerCard(c, productHref(c.id))); });
    gp.hidden = true;
    var rsx = document.getElementById("readySec"); if (rsx) rsx.hidden = true;
    var cw = document.getElementById("collWrap"); if (cw) cw.hidden = false;
    buildColls(document.getElementById("collGrid"), true);
    var cn = document.getElementById("collNote");
    if (cn) cn.innerHTML = '<a href="/sticklab/ready/">شوف كل التصميمات الجاهزة · ' + READY.length + ' تصميم →</a>';
  }

  /* ---------- search ---------- */
  var qInput = document.getElementById("q"), qClear = document.getElementById("qClear"), qEmpty = document.getElementById("qEmpty");
  var qSug = document.getElementById("qSug");
  function buildSug(){
    if (!qSug || qSug.getAttribute("data-built")) return;
    var names = ["بوسترات جاهزة"].concat(READY_CATS.map(function(c){ return c.name; }));
    STICKERS.forEach(function(c){ names.push(c.ar); });
    qSug.innerHTML = names.map(function(n){ return '<button type="button" class="sug">' + n + '</button>'; }).join("");
    qSug.setAttribute("data-built", "1");
    qSug.addEventListener("click", function(e){
      var b = e.target.closest ? e.target.closest(".sug") : null;
      if (!b) return;
      qInput.value = b.textContent;
      applyFilter();
      qSug.hidden = true;
    });
  }
  if (qSug){
    buildSug();
    qInput.addEventListener("focus", function(){ qSug.hidden = false; });
    document.addEventListener("click", function(e){
      if (e.target === qInput || (qSug && qSug.contains(e.target))) return;
      qSug.hidden = true;
    });
  }
  function norm(s){
    return (s || "").toLowerCase()
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064a").replace(/\u0626/g, "\u064a")
      .replace(/\u0624/g, "\u0648").replace(/\u0629/g, "\u0647")
      .replace(/[\u0640\u064b-\u0652\u0670]/g, "")
      .replace(/\s+/g, " ").trim();
  }
  function applyFilter(){
    var term = norm(qInput.value);
    var shown = 0;
    document.querySelectorAll(".view .card").forEach(function(card){
      var hay = norm(card.getAttribute("data-search"));
      var ok = !term || hay.indexOf(term) > -1;
      card.hidden = !ok;
      if (ok) shown++;
    });
    qClear.hidden = !term;
    qEmpty.hidden = !term || shown > 0;
    if (qSug){ if (shown === 0) qSug.hidden = false; else if (term) qSug.hidden = true; }
  }
  qInput.addEventListener("input", applyFilter);
  qInput.addEventListener("search", applyFilter);
  qClear.addEventListener("click", function(){ qInput.value = ""; applyFilter(); qInput.focus(); });

  /* ---------- clear cart ---------- */
  document.getElementById("clearCart").addEventListener("click", function(){
    cart = [];
    coupon = null; couponCode = "";
    repaintAll();
    closeDrawer();
  });

  var savedRegion = loadCart();
  setRegion(savedRegion || null);


  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var el = en.target;
        var sibs = Array.prototype.slice.call(el.parentNode.children).filter(function(c){ return c.classList.contains("reveal"); });
        var i = sibs.indexOf(el);
        el.style.transitionDelay = (Math.min(i * 0.08, 0.4)) + "s";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, {rootMargin:"0px 0px -8% 0px", threshold:0.08});
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function(el){ el.classList.add("in"); });
  }


  /* ---------- checkout ---------- */
  var DELIVERY = { mode:"email", endpoint:"https://formsubmit.co/ajax/52fbeb0ed730d2a22f163bebff05f587" };
  /* أكواد الخصم: {code:"...", pct:10} نسبة، أو {code:"...", amount:25} مبلغ ثابت.
     القايمة فاضية لحد ما الأكواد الحقيقية تتحدد، وأي كود مش موجود فيها بيتراجع على التليفون. */
  var COUPONS = [{code:"STICK15", pct:15}, {code:"FIRST10", pct:10}];
  /* أكواد عدد استخداماتها محدود: العدّ على السيرفر (Apps Script)، والصفحة
     مش بتدي خصم غير لما السيرفر يقول الكود لسه شغال. */
  var LIMITED_CODES = {FIRST10: true};
  var FREE_SHIP = 1400;
  var coupon = null, couponCode = "", couponState = "";
  var checkout = document.getElementById("checkout");
  var coForm = document.getElementById("coForm");
  var coDone = document.getElementById("coDone");
  var coSum = document.getElementById("coSum");
  var coSumDone = document.getElementById("coSumDone");
  var coRef = document.getElementById("coRef");
  var fRegion = document.getElementById("fRegion");

  REGIONS.forEach(function(r){
    var o = document.createElement("option");
    o.value = r.id; o.textContent = r.ar + " · " + money(r.fee);
    fRegion.appendChild(o);
  });

  function makeRef(){
    var d = new Date(), p = function(n){ return (n < 10 ? "0" : "") + n; };
    var al = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", k = "";
    for (var i = 0; i < 4; i++) k += al[Math.floor(Math.random() * al.length)];
    return "SL-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + k;
  }
  function findCoupon(code){
    var c = String(code || "").trim().toUpperCase();
    if (!c) return null;
    for (var i = 0; i < COUPONS.length; i++){
      if (String(COUPONS[i].code).toUpperCase() === c) return COUPONS[i];
    }
    return null;
  }
  /* الخصم على المنتجات بس: الشحن مش داخل في الحساب، والناتج بيتقرب لأقرب جنيه */
  function discount(){
    if (!coupon) return 0;
    var sub = subtotal(), v = 0;
    if (coupon.pct) v = sub * coupon.pct / 100;
    else if (coupon.amount) v = coupon.amount;
    v = Math.round(v);
    return Math.max(0, Math.min(sub, v));
  }
  function freeShip(){ return subtotal() >= FREE_SHIP; }
  function shipFee(){ return freeShip() ? 0 : (region ? region.fee : 0); }
  function summaryHTML(){
    var sub = subtotal(), disc = discount(), fee = shipFee();
    var rows = cart.map(function(it){
      return '<div class="r"><span>' + itemLabel(it) + ' · ' + itemQtyText(it) + '</span><b>' + money(itemPrice(it)) + '</b></div>';
    }).join("");
    if (disc > 0){
      rows += '<div class="r disc"><span>خصم · ' + couponCode + '</span><b>− ' + money(disc) + '</b></div>';
    }
    var freeNow = freeShip();
    rows += '<div class="r"><span>الشحن' + (region ? " · " + region.ar : "") + '</span><b>' + (freeNow ? "مجاناً" : (region ? money(fee) : "حسب المنطقة")) + '</b></div>';
    var leftToFree = FREE_SHIP - sub;
    rows += '<div class="r hint"><span>' + (leftToFree > 0
      ? 'باقي لك ' + money(leftToFree) + ' على الشحن المجاني'
      : 'مبروك، الشحن المجاني اتفعل') + '</span><b></b></div>';
    rows += '<div class="r tot"><span>الإجمالي</span><b>' + money(sub - disc + fee) + '</b></div>';
    return rows;
  }
  function openCheckout(){
    if (!cart.length) return;
    coForm.hidden = false; coDone.hidden = true;
    orderErr("");
    relay("");
    if (fCoupon && couponCode){ fCoupon.value = couponCode; applyCoupon(); }
    coSum.innerHTML = summaryHTML();
    renderUploads();
    fRegion.value = region ? region.id : "";
    checkout.classList.add("on"); checkout.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(function(){ var f = document.getElementById("fName"); if (f) f.focus(); }, 140);
  }
  /* ---------- view switch ---------- */
  if (!SINGLE && !window.SL_CAT && location.hash === "#frames"){
    var fb = document.querySelector('.switch [data-view="frames"]');
    if (fb) setTimeout(function(){ fb.click(); }, 30);
  }
  var switchBtns = document.querySelectorAll(".switch [data-view]");
  switchBtns.forEach(function(b){
    b.addEventListener("click", function(){
      var v = b.getAttribute("data-view");
      switchBtns.forEach(function(x){ x.setAttribute("aria-selected", String(x === b)); });
      document.querySelectorAll(".view").forEach(function(view){
        view.classList.toggle("on", view.id === v);
      });
      document.querySelectorAll(".view.on .reveal").forEach(function(el){ el.classList.add("in"); });
      var bar = document.getElementById("topbar");
      var gap = (bar ? bar.getBoundingClientRect().height : 52) + 18;
      var head = document.querySelector(".view.on .sec-h") || document.querySelector(".view.on");
      if (head){
        var r = head.getBoundingClientRect();
        if (r.top < gap) window.scrollTo({top: Math.max(0, window.scrollY + r.top - gap), behavior: "smooth"});
      }
    });
  });

  function hasFrame(){ return cart.some(function(it){ return it.t === "poster"; }); }

  function closeCheckout(){
    checkout.classList.remove("on"); checkout.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  document.getElementById("closeCheckout").addEventListener("click", closeCheckout);
  checkout.addEventListener("click", function(e){ if (e.target === checkout) closeCheckout(); });
  document.getElementById("coAgain").addEventListener("click", function(){ closeCheckout(); });

  function wrapOf(el){ return el.parentNode; }
  function bad(el, on){ wrapOf(el).classList.toggle("bad", !!on); }
  /* رقم الموبايل بأي طريقة كتابة: 01125874109 / 1125874109 / +201125874109 /
     201125874109 / 00201125874109. بنشيل المسافات والشرطات وكود الدولة،
     وبنحفظه دايماً بالصفر في الأول. */
  function normPhone(raw){
    var s = String(raw || "").trim().replace(/[\s\-\(\)\.]/g, "");
    if (s.charAt(0) === "+") s = s.slice(1);
    if (s.indexOf("00") === 0) s = s.slice(2);
    if (s.indexOf("20") === 0 && s.length > 11) s = "0" + s.slice(2);
    if (s.length === 10 && s.charAt(0) === "1") s = "0" + s;
    return s;
  }
  function phoneOk(v){ return /^01[0125][0-9]{8}$/.test(v); }
  function validate(){
    var ok = true;
    var name = document.getElementById("fName"), phone = document.getElementById("fPhone"),
        addr = document.getElementById("fAddr"), reg = fRegion;
    var nameOk = name.value.trim().length >= 3; bad(name, !nameOk); if (!nameOk) ok = false;
    var digits = normPhone(phone.value);
    var phoneGood = phoneOk(digits); bad(phone, !phoneGood); if (!phoneGood) ok = false;
    var addrOk = addr.value.trim().length >= 10; bad(addr, !addrOk); if (!addrOk) ok = false;
    var regOk = !!reg.value; bad(reg, !regOk); if (!regOk) ok = false;
    if (hasFrame()){
      var ins = frameInputs(), missing = 0;
      ins.forEach(function(inp){
        var got = !!(inp.files && inp.files.length);
        inp.parentNode.classList.toggle("bad", !got);
        if (!got) missing++;
      });
      var upWrap = document.getElementById("fUploadWrap");
      if (upWrap) upWrap.classList.toggle("bad", missing > 0);
      if (missing || !ins.length){
        ok = false;
        /* الفريم بتصميمك مش بيكمل من غير صورة: رسالة واضحة + نوديه على مكان الرفع */
        orderErr("الفريم بتصميمك محتاج صورة. ارفع صورة لكل فريم في الأوردر، وبعدها اضغط «أكد الطلب» تاني.");
        if (upWrap){
          try { upWrap.scrollIntoView({block: "center", behavior: "smooth"}); } catch (e) { upWrap.scrollIntoView(); }
        }
        var empty = ins.filter(function(x){ return !(x.files && x.files.length); })[0];
        if (empty) setTimeout(function(){ try { empty.focus({preventScroll: true}); } catch (e) { try { empty.focus(); } catch (e2) {} } }, 250);
      }
    }
    return ok;
  }
  ["fName","fPhone","fAddr"].forEach(function(id){
    document.getElementById(id).addEventListener("input", function(){ bad(this, false); });
  });
  document.getElementById("fPhone").addEventListener("blur", function(){
    var v = normPhone(this.value);
    if (v) this.value = v;
  });
  fRegion.addEventListener("change", function(){ bad(this, false); setRegion(this.value); coSum.innerHTML = summaryHTML(); });

  var fCoupon = document.getElementById("fCoupon"),
      fCouponApply = document.getElementById("fCouponApply"),
      fCouponMsg = document.getElementById("fCouponMsg");
  function couponMsg(text, bad){
    if (!fCouponMsg) return;
    if (!text){ fCouponMsg.hidden = true; fCouponMsg.textContent = ""; return; }
    fCouponMsg.hidden = false;
    fCouponMsg.className = bad ? "coupon-msg bad" : "coupon-msg";
    fCouponMsg.textContent = text;
  }
  /* بنسأل السيرفر عن الكود المحدود قبل ما نعرض خصم. مفيش رد = مش بنعرض خصم،
     والطلب بيكمل عادي والسيرفر هو اللي بيقرر في الآخر. */
  function askServerCoupon(code, cb){
    if (!TELEGRAM_URL){ cb(""); return; }
    var url = TELEGRAM_URL + (TELEGRAM_URL.indexOf("?") > -1 ? "&" : "?") +
      "action=coupon&code=" + encodeURIComponent(code);
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var done = false;
    var timer = setTimeout(function(){ fin(""); }, 8000);
    function fin(v){
      if (done) return; done = true; clearTimeout(timer);
      try { if (ctrl) ctrl.abort(); } catch (e) {}
      cb(v);
    }
    fetch(url, { method: "GET", signal: ctrl ? ctrl.signal : undefined })
      .then(function(r){ return r.text(); })
      .then(function(t){
        var j = null;
        try { j = JSON.parse(t); } catch (e) {}
        if (j && j.coupon && typeof j.coupon.valid !== "undefined") fin(j.coupon.valid ? "ok" : "expired");
        else fin("");
      })
      .catch(function(){ fin(""); });
  }
  function applyCoupon(){
    var code = String(fCoupon.value || "").trim().toUpperCase();
    fCoupon.value = code;
    var hit = findCoupon(code);
    couponCode = code;
    couponState = "";
    if (!code){
      coupon = null;
      couponMsg("");
      coSum.innerHTML = summaryHTML();
      repaintAll();
      return;
    }
    if (hit && LIMITED_CODES[code]){
      /* كود محدود: مفيش خصم على الشاشة غير لما السيرفر يقول لسه شغال */
      coupon = null;
      couponState = "checking";
      couponMsg("بنراجع الكود...", false);
      coSum.innerHTML = summaryHTML();
      repaintAll();
      askServerCoupon(code, function(state){
        if (couponCode !== code) return;
        couponState = state;
        coupon = (state === "ok") ? hit : null;
        if (state === "ok"){
          couponMsg("الكود " + code + " اتفعّل · خصم " + hit.pct + "%", false);
        } else if (state === "expired"){
          couponMsg("الكود " + code + " خلص ومابقاش ينفع. الطلب هيكمل بالسعر العادي.", true);
        } else {
          couponMsg("الكود " + code + " هيتراجع معاك على التليفون قبل تأكيد الطلب، ولو سليم بيتطبق على الأوردر.", true);
        }
        coSum.innerHTML = summaryHTML();
        repaintAll();
      });
      return;
    }
    coupon = hit || null;
    couponState = hit ? "ok" : "";
    if (hit){
      couponMsg("الكود " + code + " اتفعّل · " + (hit.pct ? "خصم " + hit.pct + "%" : "خصم " + money(hit.amount)), false);
    } else {
      couponMsg("الكود " + code + " هيتراجع معاك على التليفون قبل تأكيد الطلب، ولو سليم بيتطبق على الأوردر.", true);
    }
    coSum.innerHTML = summaryHTML();
    repaintAll();
  }
  if (fCouponApply) fCouponApply.addEventListener("click", applyCoupon);
  if (fCoupon){
    fCoupon.addEventListener("keydown", function(e){
      if (e.key === "Enter"){ e.preventDefault(); applyCoupon(); }
    });
    fCoupon.addEventListener("blur", function(){
      if (String(fCoupon.value || "").trim().toUpperCase() !== couponCode) applyCoupon();
    });
  }

  function frameInputs(){ return [].slice.call(document.querySelectorAll("#fUploadList input[type=file]")); }
  function slotKey(it, k){ return (it.t === "poster" ? "poster:" + it.id : "item:" + it.id) + "#" + k; }
  function renderUploads(){
    var wrap = document.getElementById("fUploadWrap"), list = document.getElementById("fUploadList");
    if (!wrap || !list) return;
    var slots = [];
    cart.forEach(function(it){
      if (it.t !== "poster") return;
      var label = itemLabel(it);
      for (var k = 1; k <= it.q; k++) slots.push({key: slotKey(it, k), label: label + (it.q > 1 ? " · " + k : "")});
    });
    var existing = {};
    [].slice.call(list.children).forEach(function(node){ existing[node.getAttribute("data-key")] = node; });
    slots.forEach(function(slot, i){
      var node = existing[slot.key];
      if (node){
        node.querySelector("label").textContent = slot.label;
        delete existing[slot.key];
      } else {
        node = document.createElement("div");
        node.className = "f upload";
        node.setAttribute("data-key", slot.key);
        node.innerHTML = '<label></label><input name="attachment' + (i + 1) + '" type="file" accept="image/*">' +
          '<span class="err">لازم ترفع صورة الفريم ده قبل ما تأكد الطلب.</span>';
        node.querySelector("label").textContent = slot.label;
        var inp = node.querySelector("input");
        inp.id = "fFile-" + slot.key.replace(/[^a-z0-9]/gi, "");
        node.querySelector("label").setAttribute("for", inp.id);
        inp.addEventListener("change", function(){
          node.classList.remove("bad");
          var all = frameInputs().every(function(x){ return x.files && x.files.length; });
          if (all) wrap.classList.remove("bad");
        });
      }
      list.appendChild(node);
    });
    Object.keys(existing).forEach(function(k){ var n = existing[k]; if (n.parentNode) n.parentNode.removeChild(n); });
    // keep field names unique and in order
    frameInputs().forEach(function(inp, i){ inp.name = "attachment" + (i + 1); });
    wrap.hidden = !slots.length;
    if (!slots.length) wrap.classList.remove("bad");
  }
  function fErr(msg){
    var wrap = document.getElementById("fUploadWrap");
    if (!wrap) return;
    var err = wrap.querySelector(".up-err");
    if (err) err.textContent = msg || "لازم ترفع صورة لكل فريم في الأوردر.";
    wrap.classList.toggle("bad", !!msg);
  }
  function shrinkTo(inp, file, cb){
    if (typeof DataTransfer === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) return cb(file);
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function(){
      var max = 2000, w = img.width, h = img.height;
      if (w > max || h > max){ var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      try { c.getContext("2d").drawImage(img, 0, 0, w, h); } catch (e) { URL.revokeObjectURL(url); return cb(file); }
      c.toBlob(function(b){
        URL.revokeObjectURL(url);
        if (!b) return cb(file);
        try {
          var dt = new DataTransfer();
          dt.items.add(new File([b], "frame.jpg", {type: "image/jpeg"}));
          inp.files = dt.files;
          cb(true);
        } catch (e) { cb(false); }
      }, "image/jpeg", 0.85);
    };
    img.onerror = function(){ URL.revokeObjectURL(url); cb(false); };
    img.src = url;
  }
  function prepareFrameFiles(cb, keep){
    var ins = keep && keep.length ? keep : frameInputs(), i = 0;
    (function step(){
      if (i >= ins.length){
        var total = 0;
        ins.forEach(function(x){ total += (x.files && x.files[0]) ? x.files[0].size : 0; });
        return cb(total <= 9 * 1024 * 1024);
      }
      var inp = ins[i++], file = inp.files && inp.files[0];
      if (!file) return cb(false);
      if (file.size <= 4 * 1024 * 1024) return step();
      shrinkTo(inp, file, function(){ step(); });
    })();
  }
  function sendWithFile(o, keep){
    var ins = keep && keep.length ? keep : frameInputs();
    if (!ins.length) return;
    var form = document.createElement("form");
    form.method = "POST";
    form.action = DELIVERY.endpoint.replace("/ajax/", "/");
    form.enctype = "multipart/form-data";
    form.target = "slSink";
    form.style.display = "none";
    var fields = {
      _subject: "صور أوردر " + o.ref,
      _template: "table",
      _captcha: "false",
      "رقم الطلب": o.ref,
      "عدد الصور": ins.length,
      "ملاحظة": "صور الفريمات الخاصة بالأوردر " + o.ref
    };
    Object.keys(fields).forEach(function(k){
      var i = document.createElement("input");
      i.type = "hidden"; i.name = k; i.value = fields[k];
      form.appendChild(i);
    });
    ins.forEach(function(inp){ form.appendChild(inp); });
    document.body.appendChild(form);
    form.submit();
  }

  function orderPayload(files){
    files = files || [];
    return {
      ref: makeRef(),
      created: new Date().toISOString(),
      name: document.getElementById("fName").value.trim(),
      phone: normPhone(document.getElementById("fPhone").value),
      address: document.getElementById("fAddr").value.trim(),
      note: document.getElementById("fNote").value.trim(),
      region: region ? region.ar : "",
      shipping: shipFee(),
      freeShipping: freeShip(),
      photos: files.map(function(inp){ return inp.files && inp.files[0] ? inp.files[0].name : ""; }).filter(Boolean),
      colors: cart.filter(function(it){ return it.t === "ready" || it.t === "poster"; })
        .map(function(it){ return itemLabel(it); }).join(" | "),
      items: cart.map(function(it){ return { item: itemLabel(it), qty: it.q, desc: itemLabel(it) + " · " + itemQtyText(it), price: itemPrice(it), url: itemUrl(it), color: (it.t === "ready" || it.t === "poster") ? (it.c === "white" ? "أبيض" : "أسود") : "" }; }),
      coupon: couponCode,
      discount: discount(),
      subtotal: subtotal(),
      total: subtotal() - discount() + shipFee()
    };
  }
  function orderText(o){
    var lines = ["طلب جديد من الموقع · " + o.ref, "", o.name, o.phone, o.region, o.address];
    if (o.note) lines.push("ملاحظة: " + o.note);
    lines.push("");
    cart.forEach(function(it){ lines.push(itemLine(it)); lines.push(itemUrl(it)); });
    lines.push("", "المنتجات: " + money(o.subtotal));
    if (o.discount > 0) lines.push("الخصم (" + o.coupon + "): - " + money(o.discount));
    if (o.coupon && !o.discount) lines.push("كود الخصم المطلوب: " + o.coupon + " (يتأكد على التليفون)");
    lines.push("الشحن: " + money(o.shipping), "الإجمالي: " + money(o.total));
    return lines.join("\n");
  }
  function showDone(o){
    coRef.textContent = o.ref;
    coSumDone.innerHTML = summaryHTML();
    coForm.hidden = true; coDone.hidden = false;
  }
  /* سطر بيظهر تحت ملخص الطلب في شاشة التأكيد، لما السيرفر يحسب الخصم غير اللي كان على الشاشة */
  function doneNote(text){
    if (!coDone) return;
    var el = document.getElementById("coCouponNote");
    if (!text){ if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (!el){
      el = document.createElement("p");
      el.id = "coCouponNote";
      el.className = "deposit";
      var anchor = coSumDone || coDone.querySelector("h3");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor.nextSibling);
      else coDone.appendChild(el);
    }
    el.textContent = text;
  }
  /* السيرفر هو اللي بيقرر الخصم. لو قال إن الكود خلص (أو اتأكد بعد ما الطلب اتسجل)
     بنظبط الإجمالي اللي على الشاشة، عشان الرقم اللي قدام العميل يبقى هو الصح. */
  function syncDone(o, res){
    if (!res || !res.couponState || !coSumDone) return;
    var totEl = coSumDone.querySelector(".r.tot");
    var totB = totEl ? totEl.querySelector("b") : null;
    var discRow = coSumDone.querySelector(".r.disc");
    var code = res.coupon || o.coupon || "";
    if (res.couponState === "expired" || res.couponState === "busy"){
      if (discRow && discRow.parentNode) discRow.parentNode.removeChild(discRow);
      if (totB) totB.textContent = money(res.total);
      doneNote("كود " + code + " كان خلص قبل ما الطلب يتسجل، فالإجمالي اتحسب بالسعر الكامل " + money(res.total) + ".");
      return;
    }
    if (res.couponState === "applied" && res.discount > 0){
      if (!discRow && totEl && totEl.parentNode){
        var row = document.createElement("div");
        row.className = "r disc";
        var a = document.createElement("span");
        a.textContent = "خصم · " + code;
        var b = document.createElement("b");
        b.textContent = "− " + money(res.discount);
        row.appendChild(a); row.appendChild(b);
        totEl.parentNode.insertBefore(row, totEl);
      }
      if (totB) totB.textContent = money(res.total);
      if (!o.discount){
        doneNote("كود " + code + " اتفعّل · خصم " + money(res.discount) + "، والإجمالي " + money(res.total) + ".");
      }
    }
  }
  var coRelayEl = document.getElementById("coRelay");
  function relay(msg){
    if (!coRelayEl) return;
    if (msg){ coRelayEl.textContent = msg; coRelayEl.hidden = false; }
    else { coRelayEl.textContent = ""; coRelayEl.hidden = true; }
  }
  var coErr = document.getElementById("coErr");
  function orderErr(msg){
    if (!coErr) return;
    if (msg){ coErr.textContent = msg; coErr.hidden = false; }
    else { coErr.textContent = ""; coErr.hidden = true; }
  }
  /* ---------- طابور الأوردرات: كل محاولة بتتسجل، والفاشلة بتتعاد لوحدها ---------- */
  var QUEUE_KEY = "sticklab.orders.v1";
  function queueRead(){
    try { var a = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function queueWrite(a){ try { localStorage.setItem(QUEUE_KEY, JSON.stringify(a.slice(-25))); } catch (e) {} }
  function queueAdd(o){
    var a = queueRead().filter(function(x){ return !x.o || x.o.ref !== o.ref; });
    a.push({o: o, ts: Date.now(), tries: 0});
    queueWrite(a);
  }
  function queueDrop(ref){ queueWrite(queueRead().filter(function(x){ return x.o && x.o.ref !== ref; })); }
  function queueFail(ref){
    var a = queueRead();
    a.forEach(function(x){ if (x.o && x.o.ref === ref){ x.tries = (x.tries || 0) + 1; x.last = Date.now(); } });
    queueWrite(a);
  }
  function retryQueue(){
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    queueRead().forEach(function(x){
      if (!x.o || !x.o.ref) return;
      if ((x.tries || 0) >= 8) return;
      if (Date.now() - (x.ts || 0) < 15000) return;
      postOrder(x.o).then(function(){ queueDrop(x.o.ref); }).catch(function(){ queueFail(x.o.ref); });
    });
  }
  function fileToB64(file, cb){
    var r = new FileReader();
    r.onload = function(){
      var s = String(r.result || "");
      cb({ name: file.name, type: file.type || "image/jpeg", data: s.slice(s.indexOf(",") + 1) });
    };
    r.onerror = function(){ cb(null); };
    r.readAsDataURL(file);
  }
  /* الصور بتروح للبروكسي base64 مع الأوردر، وهو بيبعتها تيليجرام ومع الإيميل */
  function withPhotos(o, inputs){
    var files = [];
    (inputs || []).forEach(function(inp){ if (inp.files && inp.files[0]) files.push(inp.files[0]); });
    if (!files.length) return Promise.resolve(o);
    return Promise.all(files.map(function(f){
      return new Promise(function(res){ fileToB64(f, function(p){ res(p); }); });
    })).then(function(list){
      var copy = JSON.parse(JSON.stringify(o));
      copy.photos = list.filter(Boolean);
      return copy;
    });
  }
  /* بيرجع رد السيرفر زي ما هو (أو null)، عشان نعرف هو حسب الخصم إزاي */
  function postTelegram(o){
    if (!TELEGRAM_URL) return Promise.resolve(null);
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    return new Promise(function(resolve){
      var settled = false, timer = setTimeout(function(){
        if (settled) return; settled = true;
        try { if (ctrl) ctrl.abort(); } catch (e) {}
        resolve(null);
      }, 15000);
      function fin(v){ if (settled) return; settled = true; clearTimeout(timer); resolve(v); }
      fetch(TELEGRAM_URL, {
        method: "POST",
        headers: {"Content-Type": "text/plain;charset=utf-8"},
        body: JSON.stringify(o),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function(r){ return r.text(); })
        .then(function(t){ var j = null; try { j = JSON.parse(t); } catch (e) {} fin(j); })
        .catch(function(){ fin(null); });
    });
  }
  function postOrder(o){
    var payload = {
      _subject: "طلب جديد " + o.ref + " · " + o.total + " ج.م",
      _template: "table",
      "رقم الطلب": o.ref,
      "التاريخ": o.created,
      "الاسم": o.name,
      "الموبايل": o.phone,
      "المنطقة": o.region,
      "العنوان": o.address,
      "المنتجات": o.items.map(function(i){ return i.desc; }).join(" | "),
      "لون الفريم": o.colors || "أسود",
      "عدد الصور": (o.photos || []).length,
      "أسماء الصور": (o.photos || []).join(" | ") || "-",
      "المنتجات (ج.م)": o.subtotal,
      "الشحن (ج.م)": o.shipping,
      "كود الخصم": o.coupon || "-",
      "الخصم (ج.م)": o.discount,
      "الإجمالي (ج.م)": o.total,
      "ملاحظة": (o.note || "-") + (o.freeShipping ? " · شحن مجاني" : "") +
        (hasFrame() ? " · الصور بتوصل في إيميل منفصل بنفس رقم الطلب" : "")
    };
    /* من غير قطع للطلب: لو الشبكة بطيئة بنستنى لحد 90 ثانية.
       الطلب بيفضل ماشي في الخلفية، ولو رجع بعد كده بنعتبره اتسجل. */
    return new Promise(function(resolve, reject){
      var settled = false;
      var timer = setTimeout(function(){
        if (settled) return;
        settled = true;
        reject(new Error("timeout"));
      }, 90000);
      function ok(v){ if (settled) return; settled = true; clearTimeout(timer); resolve(v); }
      function no(e){ if (settled) return; settled = true; clearTimeout(timer); reject(e); }
      fetch(DELIVERY.endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json", "Accept": "application/json"},
        body: JSON.stringify(payload)
      }).then(function(r){
        return r.text().then(function(t){
          var j = null;
          try { j = JSON.parse(t); } catch (e) {}
          var good = r.ok && j && (j.success === true || String(j.success).toLowerCase() === "true");
          if (!good) throw new Error("sink " + r.status);
          return true;
        });
      }).then(ok, no);
    });
  }
  document.getElementById("orderForm").addEventListener("submit", function(e){
    e.preventDefault();
    if (!cart.length){ closeCheckout(); return; }
    if (!validate()) return;
    orderErr("");
    var frames = hasFrame();
    var frameFiles = frames ? frameInputs() : [];
    var o = orderPayload(frameFiles);
    queueAdd(o);
    var waHref = waAsk("استفسار عن أوردر " + o.ref);
    /* التأكيد بيظهر على طول. الإرسال بيتم في الخلفية والعميل مش مستني حاجة. */
    showDone(o);
    var coWa = document.getElementById("coWa");
    if (coWa){ coWa.href = waHref; coWa.classList.remove("flash"); }
    relay("وصلنا طلبك، وبنأكده في الخلفية. مش محتاج تستنى.");
    document.body.style.overflow = "hidden";
    cart = []; repaintAll();
    function sent(){
      queueDrop(o.ref);
      relay(frames ? "الطلب اتسجل ✓ · صور الفريمات اتبعتت معاه" : "الطلب اتسجل ✓");
    }
    function notYet(){
      queueFail(o.ref);
      /* الفشل بيفضل في الطابور وبينعاد لوحده من غير ما نضايق العميل برسالة. */
    }
    function startRelay(includePhotos){
      /* الصور بتروح لوحدها، مش مربوطة بنجاح رسالة الطلب: لو الإيميل اتأخر أو فشل
         الصور لسه بتتحاول، والعميل مش مستني حاجة. */
      if (includePhotos){
        try { sendWithFile(o, frameFiles); } catch (e) {}
      }
      var tg = withPhotos(o, frameFiles).then(function(payload){ return postTelegram(payload); })
        .then(function(res){ syncDone(o, res); return res; });
      if (DELIVERY.mode === "email" && DELIVERY.endpoint){
        postOrder(o).then(function(){ sent(); })
          .catch(function(){
            tg.then(function(res){ if (res && res.ok) sent(); else notYet(); });
          });
      } else {
        tg.then(function(){ sent(); });
      }
    }
    if (frames){
      prepareFrameFiles(function(sizeOk){
        if (!sizeOk){
          relay("الطلب اتسجل عندك، بس صور الفريمات أكبر من 9 ميجا فمش هتتبعت. ابعتها على واتساب بنفس رقم الطلب " + o.ref + ".");
          startRelay(false);
        } else startRelay(true);
      }, frameFiles);
    } else startRelay(false);
  });

  retryQueue();

  /* ستينج الافتتاح: مرة واحدة في الجلسة، ومش بيمنع أي حاجة تحته */
  (function introSting(){
    var el = document.getElementById("intro");
    if (!el) return;
    try { if (sessionStorage.getItem("sticklab.intro") === "1") return; } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.hidden = false;
    try { sessionStorage.setItem("sticklab.intro", "1"); } catch (e) {}
    setTimeout(function(){ el.classList.add("out"); }, 1000);
    setTimeout(function(){ el.hidden = true; }, 1420);
  })();
  var top = document.getElementById("topbar");
  function onScroll(){ top.classList.toggle("stuck", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();
})();

/* reviews carousel */
(function(){
  var box=document.getElementById('revs');
  if(!box) return;
  var cards=[].slice.call(box.children);
  var dots=document.getElementById('revsDots');
  cards.forEach(function(c,i){
    c.setAttribute('draggable','false');
    var im=c.querySelector('img'); if(im) im.setAttribute('draggable','false');
    if(dots){
      var b=document.createElement('button');
      b.type='button'; b.className='revs-dot'; b.setAttribute('aria-label','مراجعة '+(i+1));
      b.addEventListener('click',function(){ c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'}); });
      dots.appendChild(b);
    }
  });
  function nearest(){
    var mid=box.getBoundingClientRect().left+box.clientWidth/2, best=0, bd=1e9;
    cards.forEach(function(c,i){
      var r=c.getBoundingClientRect(), d=Math.abs(r.left+r.width/2-mid);
      if(d<bd){bd=d;best=i;}
    });
    return best;
  }
  function sync(){
    var i=nearest();
    if(dots) [].forEach.call(dots.children,function(d,j){ d.classList.toggle('on',j===i); });
  }
  var t; box.addEventListener('scroll',function(){ clearTimeout(t); t=setTimeout(sync,60); },{passive:true});
  window.addEventListener('resize',sync);
  sync();
})();
