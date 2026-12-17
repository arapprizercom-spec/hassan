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
$("#copy").onclick = async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText("@js58_");
    btn.textContent = "تم النسخ";
  } catch {
    prompt("انسخ المعرّف", "@js58_");
  }
};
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
];
const gallery = $("#gallery"),
  slides = $("#slides"),
  works = $("#works"),
  modal = $("dialog");
let list = projects,
  index = 0;
let drag = null;
function render() {
  works.style.setProperty("--slides", list.length - 1);
  gallery.innerHTML = list
    .map(([slug, title, category, , img]) => {
      return (
        '<a href="#work/' +
        slug +
        '"><div class="poster"><img src="art' +
        img +
        '.webp" alt=""><b>' +
        ["فَشّة", "وصف صورة؟", "فكرة تطير", "مو كل ترند"][img] +
        "</b><span>0" +
        (projects.findIndex((p) => p[0] === slug) + 1) +
        " / 04</span></div>" +
        title +
        " ←<small>" +
        category +
        "</small></a>"
      );
    })
    .join("");
  slides.hidden = list.length === 1;
  const thumbs = $("#thumbs");
  thumbs.hidden = slides.hidden;
  thumbs.replaceChildren();
  list.forEach(([, title, , , img], i) => {
    const b = document.createElement("button");
    b.ariaLabel = title;
    b.style.backgroundImage = "url(art" + img + ".webp)";
    b.onclick = () => selectCard(i);
    thumbs.append(b);
  });
  layoutCards(index);
}
function layoutCards(pos) {
  const max = list.length - 1;
  pos = Math.min(max, Math.max(0, pos));
  index = Math.round(pos);
  Array.from(gallery.children).forEach((card, i) => {
    const delta = pos - i,
      distance = Math.min(1, Math.abs(delta));
    card.style.transform =
      "translateX(" +
      delta * 107 +
      "%) translateY(" +
      distance * 5 +
      "%) rotate(" +
      delta * 5 +
      "deg) scale(" +
      (1 - distance * 0.14) +
      ")";
    card.style.opacity = 1 - distance * 0.32;
    card.tabIndex = i === index ? 0 : -1;
    $("#thumbs").children[i].setAttribute("aria-pressed", i === index);
  });
  slides.firstElementChild.disabled = index === 0;
  slides.lastElementChild.disabled = index === max;
  $("#slides output").textContent = "0" + (index + 1) + " / 0" + list.length;
}
function deckSpan() {
  return works.offsetHeight - $(".showcase").offsetHeight;
}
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
function syncDeck() {
  if (drag || !deckSpan()) return;
  const v =
    ($("header").offsetHeight - works.getBoundingClientRect().top) / deckSpan();
  layoutCards((v * 1.12 - 0.06) * (list.length - 1));
}
function selectCard(i) {
  const max = list.length - 1;
  i = Math.min(max, Math.max(0, i));
  if (!deckSpan() || !max) {
    layoutCards(i);
    return;
  }
  scrollTo({
    top:
      works.offsetTop -
      $("header").offsetHeight +
      (deckSpan() * (i / max + 0.06)) / 1.12,
    behavior: "smooth",
  });
}
for (const name of new Set(["الكل", ...projects.map((p) => p[2])])) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    $("#filters .selected")?.classList.remove("selected");
    b.className = "selected";
    const keep =
      works.getBoundingClientRect().top <= $("header").offsetHeight + 1;
    list = projects.filter((p) => name === "الكل" || p[2] === name);
    index = 0;
    render();
    if (keep) works.scrollIntoView({ behavior: "instant" });
  };
  $("#filters").append(b);
}
$("#filters button").click();
const shift = (n) => selectCard(index + n);
slides.firstElementChild.onclick = () => shift(-1);
slides.lastElementChild.onclick = () => shift(1);
gallery.onpointerdown = (e) => {
  drag = { x: e.clientX, i: index };
};
gallery.onpointermove = (e) => {
  if (!drag) return;
  const d = e.clientX - drag.x;
  if (Math.abs(d) > 8 || drag.moved) {
    drag.moved = true;
    gallery.setPointerCapture(e.pointerId);
    layoutCards(drag.i + d / gallery.firstElementChild.offsetWidth);
  }
};
gallery.onpointercancel = () => {
  drag = null;
  syncDeck();
};
gallery.onpointerup = (e) => {
  if (!drag) return;
  const { x, i, moved } = drag;
  drag = null;
  if (!moved) return;
  const d = e.clientX - x;
  const target = Math.min(
    list.length - 1,
    Math.max(0, i + (Math.abs(d) > 35 ? Math.sign(d) : 0)),
  );
  layoutCards(target);
  if (deckSpan() && list.length > 1)
    scrollTo({
      top:
        works.offsetTop -
        $("header").offsetHeight +
        (deckSpan() * (target / (list.length - 1) + 0.06)) / 1.12,
      behavior: "instant",
    });
};
gallery.ondragstart = (e) => e.preventDefault();
$("#works").onkeydown = (e) => {
  if (e.key === "ArrowLeft") shift(1);
  if (e.key === "ArrowRight") shift(-1);
};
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
  ][img];
  const slogan = ["فَشّة", "وصف صورة؟", "فكرة تطير", "مو كل ترند"][img];
  article.innerHTML = `<div class="case"><div class="poster"><img src="art${img}.webp" alt="${title}"><b>${slogan}</b></div>
 <div><small>${category} · نموذج شخصي بصورة مولّدة</small><h2>${title}</h2><h3>المطلوب</h3><p>${goal}</p><h3>القرار البصري</h3><p>${desc}</p><button class="dark" data-order="${title}">أريد شغل بهالأسلوب ←</button></div></div>
 <h3>تطبيق الفكرة على المنشور والستوري</h3>
 <div class="variants"><div style="background-image:url(art${img}.webp)"><b>${slogan}</b></div><div style="background-image:url(art${img}.webp)"><b>${["بارد للآخر!", "ابدأ من الضوء", "أطلق فكرتك", "اختار أسلوبك"][img]}</b></div></div>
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
    "أول شي يلفتني؟ التفاصيل. حرّك النظارة وشوف شنو ينعكس بالعدسة.",
    "<button>قارن الصورتين</button>",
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
    "وهنا تصير الفكرة غلاف. من كاميرا صغيرة إلى سؤال يفتح القصة.",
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
  b.textContent = "0" + (i + 1);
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
  const zoom = ease((v - 0.25) / 0.75);
  portal.style.setProperty("--lens", 1 + zoom * 4);
  portal.style.opacity = 1 - ease((v - 0.82) / 0.18);
  if (draw && v < 1.02) draw(zoom, mx, my);
  const arrive = ease((v - 0.82) / 0.27),
    assemble = ease((v - 1.6) / 1.25),
    finish = ease((v - 2.72) / 0.65);
  world.style.setProperty("--enter", arrive);
  world.style.setProperty(
    "--scale",
    1.75 - 0.99 * arrive + 0.22 * assemble - 0.13 * finish,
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
$("#expand").onclick = $(".start").onclick = () => {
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
    import("./glasses.js")
      .then((m) => {
        draw = m.mount(portal);
        story(position);
      })
      .catch(() => portal.classList.add("flat"));
  },
  { rootMargin: "500px" },
);
load.observe(journey);
const flight = $(".print img").cloneNode();
flight.id = "landing";
flight.hidden = true;
flight.alt = "";
document.body.append(flight);
function land() {
  const end = gallery.querySelector('a[href="#work/photo"] img');
  const start = $(".print img");
  const y = stage.getBoundingClientRect().top;
  if (!reduced.matches && y === $("header").offsetHeight && chapter === 0) {
    portal.style.translate = "0 " + Math.max(0, 0.22 - position) * -80 + "px";
  } else portal.style.translate = "";
  const t = clamp(($("header").offsetHeight - y) / stage.offsetHeight);
  const active =
    end &&
    !modal.open &&
    !reduced.matches &&
    chapter === 3 &&
    t > 0 &&
    t < 1 &&
    span() > 0;
  flight.hidden = !active;
  start.style.visibility = active ? "hidden" : "";
  if (end) end.style.visibility = active ? "hidden" : "";
  if (!active) return;
  const a = start.getBoundingClientRect(),
    b = end.getBoundingClientRect();
  flight.style.borderRadius = 14 + 8 * ease(t) + "px";
  for (const k of ["top", "left", "width", "height"])
    flight.style[k] = a[k] + (b[k] - a[k]) * ease(t) + "px";
}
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
  land();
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
  render();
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
