const projects = [
  [
    "photo",
    "كيف تكتب وصف صورة؟",
    "ذكاء اصطناعي",
    "شلون توصف الصورة اللي ببالك؟ نبدأ بالموضوع، نحدد زاوية الكاميرا، ونختار الضوء.",
    1,
  ],
  [
    "product",
    "دفعة انتعاش",
    "تصميم",
    "لون واحد يجمع العبوة والفاكهة، وقطرات الماء تعطي اللقطة إحساس البرودة والحركة.",
    0,
  ],
  [
    "trends",
    "مو كل ترند لازم تستخدمه",
    "ذكاء اصطناعي",
    "هل يخدم الترند الرسالة؟ جرّب تقارن بين صورة كلاسيكية وتفصيل عصري يغيّر معناها.",
    3,
  ],
  [
    "social",
    "تصاميم السوشيال ميديا",
    "تصميم",
    "قلم يتحول إلى صاروخ. استعارة بصرية تختصر لحظة انطلاق الفكرة.",
    2,
  ],
  [
    "stride",
    "خطوة أسرع",
    "تصميم",
    "انحناء القماش البرتقالي يقود العين مع حركة الحذاء فوق الأزرق.",
    4,
  ],
  [
    "pistachio",
    "فستق يذوب",
    "تصميم",
    "لقطة قريبة تبرز الملمس مع خلفية وردية تفصل الأخضر عن محيطه.",
    5,
  ],
  [
    "sound",
    "نبض المعدن",
    "ذكاء اصطناعي",
    "يتحوّل لمعان السماعة إلى موجة فضية على خلفية حمراء.",
    6,
  ],
  [
    "amber",
    "ظلّ العنبر",
    "ذكاء اصطناعي",
    "ضوء جانبي وظلال سعف النخيل يمنحان الزجاج عمقًا دافئًا.",
    7,
  ],
];
const titles = [
  "فَشّة",
  "وصف صورة؟",
  "فكرة تطير",
  "مو كل ترند",
  "خطوة أسرع",
  "فستق يذوب",
  "نبض المعدن",
  "ظلّ العنبر",
];
const labels = [
  ["#ffac77", "CITRUS", "إعلان مشروب بلون البرتقال ورذاذ الماء."],
  ["#cbb7ef", "VISION", "كيف تتحوّل الكلمات إلى لقطة؟"],
  ["#a9d3ef", "LIFT", "انطلاقة فكرة على شكل صاروخ."],
  ["#c9df93", "TREND", "تمثال كلاسيكي بتفصيلة معاصرة."],
  ["#a9bdf4", "STRIDE", "حملة رياضية تستكشف الخفّة والحركة."],
  ["#f6bbc9", "PISTACHIO", "لون الفستق وملمس الصيف."],
  ["#ed8c77", "SOUND", "تجربة في انعكاس المعدن وإيقاع الصوت."],
  ["#efd194", "AMBER", "عطر دافئ بين الضوء وظلّ النخيل."],
];
const goals = [
  "إطلاق مشروب برتقال خيالي باسم فشّة، بلقطة توصل البرودة قبل قراءة النص.",
  "تبسيط كتابة وصف الصور بمثال واضح للمبتدئين.",
  "تحويل لحظة بداية المشروع إلى غلاف يلهم المصمّمين.",
  "طرح سؤال عن الموضة من خلال التناقض بين زمنين.",
  "إظهار خفة الحذاء الرياضي.",
  "تقديم نكهة صيفية مرحة.",
  "ترجمة الصوت إلى حركة مرئية.",
  "تقديم العطر في مشهد صحراوي هادئ.",
];
function gateway(event, link, color) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  event.preventDefault();
  const mask = document.createElement("div");
  const rect = link.getBoundingClientRect();
  const center = event.detail
    ? [event.clientX, event.clientY]
    : [rect.x + rect.width / 2, rect.y + rect.height / 2];
  Object.assign(mask.style, {
    position: "fixed",
    inset: 0,
    zIndex: 999,
    background: color,
  });
  document.body.append(mask);
  const at = center[0] + "px " + center[1] + "px";
  const motion = mask.animate(
    [
      { clipPath: "circle(0 at " + at + ")" },
      { clipPath: "circle(150vmax at " + at + ")" },
    ],
    { duration: 580, easing: "cubic-bezier(.6,0,.18,1)", fill: "forwards" },
  );
  motion.finished.then(() => location.assign(link.href));
  window.addEventListener("pageshow", () => mask.remove(), { once: true });
}
function normalClick(e) {
  return (
    !e.defaultPrevented &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    !e.altKey &&
    e.button === 0
  );
}
