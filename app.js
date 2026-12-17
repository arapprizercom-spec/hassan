const $ = (s) => document.querySelector(s);
const mobile = matchMedia("(max-width:850px)"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)");
const face = $("#portrait"),
  nav = $("nav");
$(".badge polygon").setAttribute(
  "points",
  Array.from({ length: 36 }, (_, n) => {
    const a = (n * Math.PI) / 18,
      r = n % 2 ? 43 : 55;
    return [r * Math.cos(a), r * Math.sin(a)];
  }).join(" "),
);
const canvas = face.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const photo = new Image();
const hint = $(".switch");
let pinned = false,
  inside = false,
  x = 0.43,
  y = 0.41,
  tx = x,
  ty = y,
  trail = [],
  last = 0,
  raf = 0,
  opacity = 0,
  demo = 0;
function schedule() {
  if (!raf && photo.naturalWidth) raf = requestAnimationFrame(paint);
}
function paint(t) {
  raf = 0;
  const dt = Math.min(80, t - last);
  last = t;
  const w = canvas.width;
  if (demo) {
    const u = (t - demo) / 1550;
    tx = 0.28 + 0.37 * u;
    ty = 0.4 + 0.06 * Math.sin(u * Math.PI);
    if (u >= 1) demo = 0;
  }
  const alpha = reduced.matches ? 1 : 1 - Math.exp(-dt / 60);
  x += (tx - x) * alpha;
  y += (ty - y) * alpha;
  opacity +=
    (Number(pinned) - opacity) * (reduced.matches ? 1 : 1 - Math.exp(-dt / 85));
  ctx.clearRect(0, 0, w, w);
  if ((inside || demo) && !pinned) {
    if (
      !trail.length ||
      Math.hypot(x - trail.at(-1).x, y - trail.at(-1).y) > 0.009
    )
      trail.push({ x, y, t });
    else trail.at(-1).t = t;
  }
  trail = trail.filter((v) => t - v.t < 410);
  if (reduced.matches) trail = trail.slice(-1);
  for (const v of trail) {
    const r = w * 0.24 * (1 - (t - v.t) / 410);
    const g = ctx.createRadialGradient(
      w * v.x,
      w * v.y,
      0,
      w * v.x,
      w * v.y,
      r,
    );
    g.addColorStop(0, "black");
    g.addColorStop(0.8, "black");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(w * v.x - r, w * v.y - r, 2 * r, 2 * r);
  }
  ctx.fillStyle = "rgba(0,0,0," + opacity + ")";
  ctx.fillRect(0, 0, w, w);
  ctx.globalCompositeOperation = "source-in";
  ctx.drawImage(
    photo,
    photo.width / 2,
    0,
    photo.width / 2,
    photo.height,
    0,
    0,
    w,
    w,
  );
  ctx.globalCompositeOperation = "source-over";
  if (inside && !pinned) {
    ctx.beginPath();
    ctx.arc(x * w, y * w, w * 0.235, 0, 2 * Math.PI);
    ctx.strokeStyle = "#ffffffad";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (
    demo ||
    Math.abs(opacity - Number(pinned)) > 0.002 ||
    (trail.length &&
      (!inside ||
        trail.length > 1 ||
        Math.abs(x - tx) + Math.abs(y - ty) > 0.001))
  )
    schedule();
}
photo.onload = () => {
  canvas.width = canvas.height = photo.height;
  if (!inside && !pinned && !reduced.matches) demo = performance.now();
  schedule();
};
photo.src = "portrait.webp";
function follow(e) {
  const rect = face.getBoundingClientRect();
  tx = (e.clientX - rect.left) / rect.width;
  ty = (e.clientY - rect.top) / rect.height;
  demo = 0;
  inside = true;
  schedule();
}
let down, dragged;
face.onpointerdown = (e) => {
  down = [e.clientX, e.clientY];
  dragged = false;
  follow(e);
};
face.onpointermove = (e) => {
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8)
    dragged = true;
  follow(e);
};
function leave() {
  inside = false;
  down = null;
  if (reduced.matches) trail = [];
  schedule();
}
face.onpointercancel = face.onpointerleave = leave;
face.onpointerup = (e) => {
  down = null;
  if (e.pointerType === "touch") leave();
};
face.onclick = (e) => {
  if (dragged && e.detail) return;
  leave();
  demo = 0;
  pinned = !pinned;
  trail = [];
  face.setAttribute("aria-pressed", pinned);
  hint.textContent = pinned ? "أظهر حسن ◑" : "أظهر الشخصية ◐";
  schedule();
};
$("#menu").onclick = () => nav.classList.toggle("open");
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) nav.classList.remove("open");
});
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
const gallery = $("#gallery"),
  slides = $("#slides"),
  works = $("#works"),
  modal = $("dialog");
let list = projects,
  paused = reduced.matches,
  phase = 0,
  dragging = null,
  slideBy = 0,
  lastTime = 0;
const pause = $("#pause");
function pauseLabel() {
  pause.textContent = paused ? "تشغيل الحركة ◀" : "إيقاف الحركة Ⅱ";
}
pauseLabel();
pause.onclick = () => {
  paused = !paused;
  pauseLabel();
};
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
function render() {
  gallery.replaceChildren();
  const strip = document.createElement("div");
  strip.className = "film";
  const reel = document.createElement("div");
  reel.className = "reel";
  for (const [slug, title, category, , img] of [
    list[0],
    ...list.slice(1).reverse(),
  ]) {
    const a = document.createElement("a");
    const [color, word, caption] = labels[img];
    a.href = "#work/" + slug;
    a.ariaLabel = title;
    a.style.setProperty("--paper-tone", color);
    a.innerHTML = `<div class="meta"><span>0${projects.findIndex((p) => p[0] === slug) + 1}</span><span>${category}</span></div>
 <span class="ghost" aria-hidden="true">${word}</span>
 <span class="object" style="background-position:${((img % 4) * 100) / 3}% ${img < 4 ? 0 : 100}%" aria-hidden="true"></span>
 <div class="caption"><strong>${title}</strong><small>${caption}</small></div>`;
    a.tabIndex = -1;
    reel.append(a);
  }
  strip.append(reel, reel.cloneNode(true), reel.cloneNode(true));
  gallery.append(strip);
  const links = document.createElement("div");
  links.className = "accessibleWorks";
  links.innerHTML = list
    .map(([slug, title]) => '<a href="#work/' + slug + '">' + title + "</a>")
    .join("");
  gallery.append(links);
  syncDeck();
}
function syncDeck() {
  const bounds = works.getBoundingClientRect();
  if (bounds.bottom < 0 || bounds.top > innerHeight) return;
  const progress = Math.min(
    1,
    Math.max(
      0,
      ($("header").offsetHeight - bounds.top) /
        Math.max(1, bounds.height - $(".showcase").offsetHeight),
    ),
  );
  const unit = gallery.querySelector(".reel")?.getBoundingClientRect().width;
  if (!unit) return;
  const strip = gallery.firstElementChild;
  const pitch = unit / list.length;
  const distance =
    phase + (reduced.matches ? 0 : progress * pitch * (list.length - 1));
  const offset = (distance + gallery.clientWidth / 2 - pitch * 0.5) % unit;
  const x = ((offset + unit) % unit) - unit;
  strip.style.transform = "translate3d(" + x + "px,0,0)";
  if (!reduced.matches)
    strip.querySelectorAll("a").forEach((card, i) => {
      const pos = x + (i + 0.5) * pitch;
      if (pos > -pitch && pos < gallery.clientWidth + pitch)
        card.style.setProperty(
          "--pan",
          (pos / gallery.clientWidth - 0.5).toFixed(4),
        );
    });
}
function tick(now) {
  if ((!paused || slideBy) && !dragging && !modal.open) {
    const step = Math.abs(slideBy) < 0.5 ? slideBy : slideBy * 0.17;
    slideBy -= step;
    phase += step;
    if (!paused)
      phase +=
        Math.min(60, now - lastTime) * (gallery.matches(":hover") ? 0 : 0.026);
    syncDeck();
  }
  lastTime = now;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
gallery.onpointerdown = (e) => {
  const row = e.target.closest(".film");
  slideBy = 0;
  if (row) dragging = { row, x: e.clientX, phase };
};
gallery.onpointermove = (e) => {
  if (!dragging) return;
  const dx = e.clientX - dragging.x;
  if (Math.abs(dx) > 6 || dragging.moved) {
    dragging.moved = true;
    gallery.setPointerCapture(e.pointerId);
    phase =
      dragging.phase +
      dx * (dragging.row === gallery.firstElementChild ? 1 : -1);
    syncDeck();
  }
};
gallery.onpointercancel = gallery.onpointerup = () => (dragging = null);
gallery.ondragstart = () => false;
function move(dir) {
  slideBy +=
    dir *
    (gallery.querySelector(".reel").getBoundingClientRect().width /
      list.length);
  if (reduced.matches) {
    phase += slideBy;
    slideBy = 0;
  }
  syncDeck();
}
slides.firstElementChild.onclick = () => move(-1);
slides.lastElementChild.onclick = () => move(1);
works.onkeydown = (e) => {
  if (e.key === "ArrowLeft") move(1);
  if (e.key === "ArrowRight") move(-1);
};
for (const id of ["about", "services"]) {
  const anchor = document.createElement("div");
  $("#" + id).before(anchor);
  document.querySelectorAll('a[href="#' + id + '"]').forEach((link) =>
    link.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState(null, "", "#" + id);
      anchor.scrollIntoView();
    }),
  );
}
for (const name of new Set(["الكل", ...projects.map((p) => p[2])])) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    $("#filters .selected")?.classList.remove("selected");
    b.className = "selected";
    list = projects.filter((p) => name === "الكل" || p[2] === name);
    phase = 0;
    render();
  };
  $("#filters").append(b);
}
$("#filters button").click();
const brief = $("#brief"),
  article = $("article");
let source = null,
  opened = null;
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#work/"]');
  if (link) source = link;
  const order = e.target.closest("[data-order]");
  if (!order) return;
  const ref = opened ? "\n" + location.href : "";
  article.hidden = true;
  brief.hidden = false;
  $("#return").hidden = !opened;
  $("#brief output").textContent = "";
  $("textarea").value =
    "هلا حسن، حاب أحچي وياك عن «" +
    order.dataset.order +
    "». ممكن نناقش التفاصيل والتكلفة؟" +
    ref +
    "\nمشروعي: …\nالمنصّة وعدد التصاميم: …\nالموعد المطلوب: …";
  modal.showModal();
  modal.scrollTop = 0;
  $("textarea").focus();
});
brief.onsubmit = async (e) => {
  e.preventDefault();
  try {
    await navigator.clipboard.writeText($("textarea").value);
    $("#brief output").textContent = "تم النسخ، افتح حساب حسن والصق الرسالة.";
  } catch {
    $("textarea").select();
    $("#brief output").textContent = "الرسالة محدّدة، انسخها يدويًا.";
  }
};
$("#return").onclick = () => route();
function route() {
  const project = projects.find((p) => location.hash === "#work/" + p[0]);
  if (!project) {
    modal.close();
    opened = null;
    source = null;
    return;
  }
  opened = project;
  const [slug, title, category, desc, img] = project;
  const pool = list.includes(project) ? list : projects;
  const next = pool[(pool.indexOf(project) + 1) % pool.length];
  brief.hidden = true;
  article.hidden = false;
  const goal = [
    "إطلاق مشروب برتقال خيالي باسم فشّة، بلقطة توصل البرودة قبل قراءة النص.",
    "تبسيط كتابة وصف الصور بمثال واضح للمبتدئين.",
    "تحويل لحظة بداية المشروع إلى غلاف يلهم المصمّمين.",
    "طرح سؤال عن الموضة من خلال التناقض بين زمنين.",
    "إظهار خفة الحذاء الرياضي.",
    "تقديم نكهة صيفية مرحة.",
    "ترجمة الصوت إلى حركة مرئية.",
    "تقديم العطر في مشهد صحراوي هادئ.",
  ][img];
  const slogan = titles[img];
  article.innerHTML = `<div class="case"><div class="poster"><img src="art${img}.webp" alt="${title}"><b>${slogan}</b></div>
 <div><small>${category} · نموذج شخصي بصورة مولّدة</small><h2>${title}</h2><h3>المطلوب</h3><p>${goal}</p><h3>القرار البصري</h3><p>${desc}</p><button class="dark" data-order="${title}">أريد شغل بهالأسلوب ←</button></div></div>
 <h3>تطبيق الفكرة على المنشور والستوري</h3>
 <div class="variants"><div style="background-image:url(art${img}.webp)"><b>${slogan}</b></div><div style="background-image:url(art${img}.webp)"><b>${["بارد للآخر!", "ابدأ من الضوء", "أطلق فكرتك", "اختار أسلوبك", "انطلق", "ذوق الصيف", "اسمع الفرق", "أثر يبقى"][img]}</b></div></div>
 ${pool.length > 1 ? '<button id="another">العمل التالي ←</button>' : ""} <a href="#works">ارجع للمعرض</a>`;
  if ($("#another"))
    $("#another").onclick = () => location.replace("#work/" + next[0]);
  modal.showModal();
  modal.scrollTop = 0;
}
onhashchange = route;
function closeWork() {
  modal.close();
  if (!opened) return;
  const section = source?.closest("section") || $("#works");
  history.replaceState(null, "", "#" + section.id);
  if (!source?.isConnected) section.scrollIntoView({ behavior: "instant" });
  else source.focus({ preventScroll: true });
  opened = null;
  source = null;
}
$("#close").onclick = closeWork;
modal.oncancel = closeWork;
route();
const journey = $("#journey"),
  stage = $(".stage"),
  portal = $("#portal"),
  world = $("#world");
const chapters = [
  [
    "النظرة",
    "شوف انعكاس الكاميرا بالعدسة. مرّر حتى تدخل للصورة.",
    "<button>شوف الزاويتين</button>",
  ],
  [
    "الفكرة",
    "قبل ما أكتب الوصف، أتخيّل اللقطة. اختَر تفصيلة تغيّر المشهد.",
    "<button>إضاءة</button><button>زاوية</button><button>خامة</button>",
  ],
  [
    "التكوين",
    "أرتّب الصورة والعنوان حتى تنقري الفكرة من أول نظرة.",
    "<button>فكّك التصميم</button>",
  ],
  [
    "المنشور",
    "صار الغلاف جاهز. راجع حجم العنوان وشكل الصورة مثل ما راح تشوفها على الموبايل.",
    '<a class="pill" href="#work/photo">افتح الغلاف ←</a>',
  ],
];
let chapter = -1,
  draw,
  mx = 0,
  my = 0,
  position = 0;
const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const span = () => journey.offsetHeight - stage.offsetHeight;
function go(n) {
  if (n === 4) {
    $("#filters button").click();

    $("#works").scrollIntoView();
    return;
  }
  if (reduced.matches || span() <= 0) {
    story(n + 0.42);
    return;
  }
  scrollTo({
    top:
      journey.offsetTop - $("header").offsetHeight + ((n + 0.25) * span()) / 4,
    behavior: "smooth",
  });
}
chapters.forEach(([name], i) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.title = name;
  b.onclick = () => go(i);
  $("#steps").append(b);
});
function story(v) {
  position = v;
  const n = Math.min(3, Math.floor(v));
  if (chapter !== n) {
    chapter = n;
    const [name, desc, buttons] = chapters[n];
    $("#number").textContent = "0" + (n + 1) + " / 04";
    $(".story h2").textContent = name;
    $(".story p").textContent = desc;
    $("#choices").innerHTML = buttons;
    $("#prev").disabled = n === 0;
    $("#next").textContent = n === 3 ? "المعرض ←" : "التالي ←";
    stage.dataset.part = n;
    world.className = "";
    $("#steps")
      .querySelectorAll("button")
      .forEach((b, i) => b.classList.toggle("current", i === n));
    $("#choices")
      .querySelectorAll("button")
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            if (n === 0)
              b.textContent = world.classList.toggle("compare")
                ? "ارجع للنظارة"
                : "قارن الصورتين";
            if (n === 1) {
              document.body.dataset.idea = i;
              $("#choices")
                .querySelectorAll("button")
                .forEach((item, j) =>
                  item.setAttribute("aria-pressed", i === j),
                );
              $(".story p").textContent = [
                "ضوء بنفسجي من الجانب يحدّد حواف الكاميرا.",
                "ميل بسيط يعطي اللقطة إحساس الحركة.",
                "ملمس مطفي يخفّف لمعان البلاستيك.",
              ][i];
            }
            if (n === 2)
              b.textContent = world.classList.toggle("split")
                ? "جمّع التصميم"
                : "فكّك التصميم";
          }),
      );
    if (n === 1)
      $("#choices")
        .querySelectorAll("button")
        [document.body.dataset.idea]?.click();
    if (!reduced.matches)
      $(".story").animate(
        [
          { opacity: 0.2, transform: "translateY(25px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420 },
      );
  }
  const zoom = ease((v - 0.25) / 0.69);
  stage.style.setProperty("--progress", v / 4);
  stage.style.setProperty("--hue", 258 + 30 * Math.sin(v * 1.8));
  const fly = ease((v - 0.66) / 0.65);
  const explode = ease((v - 1.55) / 0.65) * (1 - ease((v - 2.28) / 0.55));
  const phone = ease((v - 2.7) / 0.67);
  world.style.setProperty("--phone", phone);
  world.style.setProperty("--explode", explode);
  world.querySelectorAll(".tunnel span").forEach((ring, i) => {
    const z = (i / 7 + v * 0.71) % 1;
    ring.style.transform =
      "rotate(" +
      (v * 33 + z * 60) +
      "deg) scale(" +
      (0.08 + z * z * 1.57) +
      ")";
    ring.style.opacity = Math.sin(z * Math.PI) * 0.43;
  });
  world.querySelectorAll(".orbit img").forEach((img, i) => {
    const angle = (2 * Math.PI * i) / 3 + v * 2.3;
    img.style.transform =
      "translate(-50%,-50%) translate3d(" +
      Math.cos(angle) * 162 +
      "%," +
      Math.sin(angle) * 121 +
      "%," +
      Math.sin(angle) * 155 +
      "px) rotate(" +
      Math.sin(angle) * 17 +
      "deg)";
  });
  portal.style.setProperty("--lens", 1 + zoom * 4);
  portal.style.opacity = 1 - ease((v - 0.82) / 0.18);
  if (draw && v < 1.02) draw(zoom, mx, my);
  const arrive = ease((v - 0.82) / 0.27),
    assemble = ease((v - 1.6) / 1.25);
  world.style.setProperty("--enter", arrive);
  world.style.setProperty(
    "--scale",
    2.25 - 1.51 * fly + 0.19 * assemble - 0.16 * phone,
  );
  world.style.setProperty("--turn", (1 - assemble) * -13 + "deg");
  world.style.setProperty("--offset", (1 - assemble) * 75 + "%");
  world.style.setProperty("--orbit", arrive * (1 - ease((v - 1.4) / 0.8)));
  world.style.setProperty("--depth", (1 - assemble) * 35 + "deg");
  world.style.setProperty("--title", ease((v - 1.85) / 0.42));
  world.style.setProperty("--drift", v * 32 + "deg");
}
$("#prev").onclick = () => go(chapter - 1);
$("#next").onclick = () => go(chapter + 1);
$(".start").onclick = () => {
  journey.classList.add("extended");
  story(0);
  journey.scrollIntoView();
};
document.querySelectorAll('a[href="#journey"]').forEach((a) =>
  a.addEventListener("click", () => {
    journey.classList.add("extended");
    story(0);
  }),
);
world.onpointermove = (e) => {
  if (reduced.matches) return;
  const rect = world.getBoundingClientRect();
  mx = (e.clientX - rect.left) / rect.width - 0.5;
  my = (e.clientY - rect.top) / rect.height - 0.5;
  world.style.setProperty("--tilt", mx * 22 + "deg");
  if (draw && position < 1) draw(ease((position - 0.25) / 0.75), mx, my);
};
const load = new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) return;
    load.disconnect();
    import("./glasses.js?v=6")
      .then((m) => {
        draw = m.mount(portal);
        story(position);
      })
      .catch(() => portal.classList.add("flat"));
  },
  { rootMargin: "500px" },
);
load.observe(journey);
$(".faces").onclick = (e) =>
  e.currentTarget.setAttribute(
    "aria-pressed",
    e.currentTarget.getAttribute("aria-pressed") !== "true",
  );
function update() {
  syncDeck();
  for (const panel of document.querySelectorAll("#services,#lab,#about")) {
    const y = panel.nextElementSibling.getBoundingClientRect().top;
    panel.style.setProperty(
      "--under",
      reduced.matches ? 0 : clamp((innerHeight - y) / innerHeight),
    );
    panel.style.top =
      Math.min($("header").offsetHeight, innerHeight - panel.offsetHeight) +
      "px";
  }
  if (!reduced.matches && scrollY < innerHeight * 1.5) {
    const v = clamp(scrollY / innerHeight);
    $(".badge").style.rotate = v * 190 + "deg";
    $(".intro").style.translate = "0 " + v * 28 + "px";
    $(".intro").style.opacity = 1 - v;
  }
  const rect = journey.getBoundingClientRect();
  if (
    !reduced.matches &&
    span() > 0 &&
    rect.bottom > 0 &&
    rect.top < innerHeight
  )
    story(
      4 * clamp(($("header").offsetHeight - rect.top) / Math.max(1, span())),
    );

  const progress =
    scrollY / (document.documentElement.scrollHeight - innerHeight);
  $("#progress").style.transform = "scaleX(" + progress + ")";
  let active = "#home";
  nav.querySelectorAll("a").forEach((a) => {
    if ($(a.hash).getBoundingClientRect().top < innerHeight * 0.38)
      active = a.hash;
  });
  nav
    .querySelectorAll("a")
    .forEach((a) => a.classList.toggle("active", a.hash === active));
}
function resize() {
  $(".hint").firstChild.textContent = mobile.matches
    ? "اسحب على الصورة"
    : "حرّك المؤشر هنا";
  update();
}
story(0);
onscroll = update;
onresize = resize;
resize();
const looks = [
  [
    "contrast(1.35) saturate(.7) hue-rotate(-24deg)",
    "ظلال عميقة وألوان أبرد تبرز قطرات الماء.",
  ],
  [
    "sepia(.54) contrast(.85) brightness(1.12)",
    "درجات دافئة وتباين أخف مثل صور الفيلم.",
  ],
  ["grayscale(1) contrast(1.2)", "اختفاء اللون يوجّه العين للضوء والملمس."],
];
$("#looks")
  .querySelectorAll("button")
  .forEach(
    (b, i) =>
      (b.onclick = () => {
        $("#looks .selected")?.classList.remove("selected");
        b.classList.add("selected");
        $(".grade img:nth-child(2)").style.filter = looks[i][0];
        $("#note").textContent = looks[i][1];
      }),
  );
$("#looks button").click();
$(".grade input").oninput = (e) =>
  $(".grade").style.setProperty("--cut", e.target.value + "%");
const reveal = new IntersectionObserver((entries) =>
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    reveal.unobserve(target);
    if (!reduced.matches)
      target.animate(
        [
          { opacity: 0, transform: "translateY(48px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 700, easing: "ease-out" },
      );
  }),
);
document
  .querySelectorAll("#works h2,#lab>div,#about>div")
  .forEach((el) => reveal.observe(el));
