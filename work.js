const $ = (s) => document.querySelector(s);
const pathMatch = location.pathname.match(/\/project\/([^/]+)\/?/);
const key =
  (pathMatch && pathMatch[1]) ||
  new URLSearchParams(location.search).get("project");
const project = projects.find((p) => p[0] === key) || projects[0];
const [slug, title, category, desc, img] = project;
const [tone, word, caption] = labels[img];
const index = projects.indexOf(project);
const canonicalUrl = "https://js.msbx.me/project/" + slug + "/";
const ogImageUrl = "https://js.msbx.me/og-" + slug + ".jpg";
document.title = title + " | حسن من زاويتين";
const description = goals[img] + " " + desc;
for (const [k, v] of Object.entries({
  description,
  "og:title": document.title,
  "og:description": description,
  "og:url": canonicalUrl,
  "og:image": ogImageUrl,
  "twitter:card": "summary_large_image",
  "twitter:title": document.title,
  "twitter:description": description,
  "twitter:image": ogImageUrl,
})) {
  let m = document.head.querySelector(
    'meta[name="' + k + '"],meta[property="' + k + '"]',
  );
  if (!m) {
    m = document.createElement("meta");
    m.setAttribute(k.startsWith("og:") ? "property" : "name", k);
    document.head.append(m);
  }
  m.content = v;
}
let c = document.head.querySelector('link[rel="canonical"]');
if (!c) {
  c = document.createElement("link");
  c.rel = "canonical";
  document.head.append(c);
}
c.href = canonicalUrl;
if (!document.head.querySelector('script[type="application/ld+json"]')) {
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description: description,
    image: "https://js.msbx.me/art" + img + ".webp",
    url: canonicalUrl,
    inLanguage: "ar",
    creator: {
      "@type": "Person",
      "@id": "https://js.msbx.me/#person",
      name: "حسن",
      url: "https://js.msbx.me/",
    },
  });
  document.head.append(ld);
}
if (location.pathname === "/work.html") {
  history.replaceState(null, "", "/project/" + slug + "/");
}
document.body.style.setProperty("--tone", tone);
function sprite(el, i) {
  el.style.backgroundPosition =
    ((i % 4) * 100) / 3 + "% " + (i < 4 ? 0 : 100) + "%";
}
sprite($(".cover .item"), img);
$("#counter").textContent = "0" + (index + 1) + " / 08";
$(".word").textContent = word;
$(".heading small").textContent = category + "　/　مشروع شخصي بصور مولّدة";
$("h1").textContent = title;
for (const el of document.images) {
  el.decoding = "async";
  el.src = "/art" + img + ".webp";
  el.alt = caption;
}
$(".reveal strong").textContent = titles[img];
$("#idea h2").textContent = caption;
$("#idea p").textContent = goals[img];
$("#idea h3+p").textContent = desc;
const taglines = [
  "بارد للآخر!",
  "ابدأ من الضوء",
  "أطلق فكرتك",
  "اختار أسلوبك",
  "انطلق",
  "ذوق الصيف",
  "اسمع الفرق",
  "أثر يبقى",
];
$(".print b").textContent = taglines[img];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function scene() {
  const progress = Math.min(
    1,
    Math.max(
      0,
      scrollY /
        Math.max(1, $("#track").offsetHeight - $(".stage").offsetHeight),
    ),
  );
  const t = progress * progress * (3 - 2 * progress);
  $(".stage").style.setProperty("--v", t);
  document.body.style.setProperty(
    "--read",
    scrollY / (document.documentElement.scrollHeight - innerHeight),
  );
}
onscroll = scene;
onresize = scene;
scene();
const inspect = $(".inspect");
function toggleZoom() {
  const on = inspect.classList.toggle("zoomed");
  $("#zoom").setAttribute("aria-pressed", on);
  $("#zoom").textContent = on ? "الصورة كاملة −" : "كبّر التفاصيل ＋";
}
inspect.onclick = $("#zoom").onclick = toggleZoom;
for (const box of [inspect, $(".cover")]) {
  box.onpointermove = (e) => {
    const r = box.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    if (box === inspect)
      box.firstChild.style.transformOrigin = x * 100 + "% " + y * 100 + "%";
    else if (!reduce.matches)
      $(".item").style.translate =
        (x - 0.5) * 40 + "px " + (y - 0.5) * 40 + "px";
  };
}
const sizes = document.querySelectorAll(".sizes button");
sizes.forEach(
  (button, i) =>
    (button.onclick = () => {
      sizes.forEach((b) => b.setAttribute("aria-pressed", b === button));
      $(".print").style.width = ["80%", "56.25%", "85%"][i];
      $(".print").style.height = i === 2 ? "85%" : "100%";
    }),
);
$("input").oninput = (e) =>
  ($(".print img").style.objectPosition = e.target.value + "% 50%");
$("input").addEventListener(
  "input",
  (e) =>
    ($(".print img").style.translate = (50 - e.target.value) * 0.12 + "% 0"),
);
$("textarea").value =
  "هلا حسن، عجبني أسلوب «" +
  title +
  "»\n" +
  canonicalUrl +
  "\nمشروعي: …\nالمنصّة وعدد التصاميم: …\nالموعد المطلوب: …";
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("textarea").value);
    $("output").textContent = "تم النسخ";
  } catch {
    $("textarea").select();
    $("output").textContent = "الرسالة محدّدة للنسخ اليدوي";
  }
};
const next = projects[(index + 1) % projects.length];
$("#next").href = "/project/" + next[0] + "/";
$("#next").style.background = labels[next[4]][0];
$("#next h2").textContent = next[1] + " ←";
sprite($("#next .item"), next[4]);
$("#next").onclick = (e) => {
  if (normalClick(e)) gateway(e, e.currentTarget, labels[next[4]][0]);
};
const origin = new URL(document.referrer || location.href);
if (
  document.referrer &&
  origin.origin === location.origin &&
  origin.pathname !== location.pathname
)
  $("#back").onclick = (e) => {
    if (normalClick(e) && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  };
document.querySelectorAll('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      if (!normalClick(e)) return;
      e.preventDefault();
      $(a.hash).scrollIntoView();
    }),
);
