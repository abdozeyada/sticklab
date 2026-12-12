# ستيك لاب · StickLab store

متجر ستيك لاب: صفحة واحدة، بدون build step، مرفوعة على GitHub Pages:
**https://abdozeyada.github.io/sticklab/**

## الملفات

```
index.html            الصفحة كلها (CSS و JS جواها)
assets/fonts/          IBM Plex Sans Arabic + Instrument Serif (woff2) و fonts.css
assets/img/            صور المجموعات والهيرو واللوجو
README.md
```

## تغيير صور المجموعات (أسهل طريقة)

كل الصور في `assets/img/`. استبدل الصورة بنفس الاسم، وخلاص:

| الملف | المجموعة |
| --- | --- |
| `pack-aot.jpg` | Attack on Titan |
| `pack-breakingbad.jpg` | Breaking Bad |
| `pack-engineer.jpg` | Engineer |
| `pack-dentist.jpg` | Dentist |
| `pack-egypt.jpg` | Egypt |
| `pack-memes.jpg` | Memes |
| `pack-rappers.jpg` | Rappers |
| `pack-valorant.jpg` | Valorant |
| `pack-gym.jpg` | Gym |
| `pack-pharmacist.jpg` | Pharmacist |
| `pack-pink.jpg` | Pink |
| `pack-realmadrid.jpg` | Real Madrid |
| `pack-doctor.jpg` | Doctor |
| `pack-barcelona.jpg` | Barcelona |
| `hero-box.jpg` | صورة الهيرو الكبيرة |
| `sl-mark.png` | لوجو SL (خلفية شفافة، أبيض) |

أي صورة كارت بتتقص تلقائيًا 4:5. أحسن مقاس للرفع 1000×1250 أو أكبر، وأقل من 400 كيلوبايت لو ممكن.

## إضافة مجموعة جديدة

في آخر `index.html` جوه `<script>`، ضيف سطر في `STICKERS`:

```js
{id:"new", en:"New Name", ar:"الاسم بالعربي", img:"assets/img/pack-new.jpg", alt:"شيت ستيكرات New Name"},
```

وحط الصورة في `assets/img/pack-new.jpg`. مش محتاج تلمس أي حاجة تانية.

## الأسعار والشحن

- `SIZES` — أحجام باكدجات الستيكرات: 5 = 35، 10 = 65، 15 = 100، أكتر من 15 = 5 للستيكرة.
- `POSTERS` — البوسترات: 20×30 ببرواز = 250، 30×40 ببرواز = 350 (كاستم، العميل بيبعت الصورة).
- `REGIONS` — مناطق الشحن: القاهرة والجيزة والدلتا والإسكندرية والزقازيق 100، مدن القناة 125، شمال الصعيد 140، جنوب الصعيد 165.
- رقم الواتساب في متغير واحد: `var WA = "201125874109";`

## إزاي الأوردر بيوصل

كل زرار «اطلب على واتساب» بيفتح `wa.me/201125874109` وبرسالة جاهزة فيها اسم المجموعة وحجم الباكدج والكمية والسعر، والشحن حسب المنطقة المختارة. السلة بتجمع كل الأصناف وتبعتهم في رسالة واحدة. مفيش backend ومفيش دفع أونلاين.

## النشر

أي تعديل: بدّل الملف في الريبو `abdozeyada/sticklab` (branch `main`)، وGitHub Pages بينشر التعديل في أقل من دقيقة.
