# فحص SEO والأداء والنشر

## ما تم تجهيزه في المشروع

### 1. الهوية البصرية والأيقونات والشعارات (متطلبات Google)
- `logo.svg` و `logo.png` (512×512 PNG) — شعار العلامة الرسمي لنتائج Google وبيانات `Organization.logo`.
- `favicon.ico` (متعدد المقاسات 16/32/48)، `favicon.svg`، `favicon-48x48.png`، `favicon-96x96.png` — متوافقة مع إرشادات Google Search (مضاعفات 48px).
- `apple-touch-icon.png` (180×180 بخلفية صلبة `#ffc400`).
- `icon-192.png`، `icon-512.png`، `icon-maskable-512.png` — أيقونات PWA وManifest.
- `og-image.jpg` (1200×630، أقل من 100KB) — صورة المشاركة الرئيسية لـ Open Graph وTwitter وWhatsApp وGoogle Discover.
- `og-{slug}.jpg` (1200×630 لكل مشروع من المشاريع الـ 8).

### 2. الصفحات الثابتة والمسارات النظيفة (Static Pre-rendering)
- تم إنشاء صفحات HTML ثابتة لكل مشروع تحت `/project/{slug}/index.html`:
  - `/project/photo/` (`art1.webp`)
  - `/project/product/` (`art0.webp`)
  - `/project/trends/` (`art3.webp`)
  - `/project/social/` (`art2.webp`)
  - `/project/stride/` (`art4.webp`)
  - `/project/pistachio/` (`art5.webp`)
  - `/project/sound/` (`art6.webp`)
  - `/project/amber/` (`art7.webp`)
- كل صفحة تحتوي على `<title>` و`description` و`canonical` و`hreflang` ووسوم `og:*` و`twitter:*` وبيانات JSON-LD (`WebPage` + `BreadcrumbList` + `CreativeWork` + `Person` + `Organization`) ومحتوى HTML كامل قابل للفهرسة بدون الحاجة إلى JavaScript.
- تحديث `index.html` ببنية HTML5 كاملة (`<head>`/`<body>`) وإزالة `meta description` المكرر وإضافة روابط الأعمال الثابتة وبيانات `@graph` الكاملة (`WebSite`, `Organization`, `Person`, `ProfilePage`, `ItemList`, `OfferCatalog`).
- صفحة `404.html` مخصصة بالعربية مع `noindex`.

### 3. ملفات الزحف والفهرسة وGEO وPWA
- `sitemap.xml` — تم تصحيح ربط الصور (`art0`↔`product`، `art1`↔`photo`، `art2`↔`social`، `art3`↔`trends`) وإزالة روابط `#hash` وإضافة `lastmod` وصور `og-*.jpg`.
- `robots.txt` — السماح بالزحف، منع `/work.html` (الصفحة الاحتياطية)، السماح الصريح بزواحف البحث الذكية (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended)، والإشارة إلى `sitemap.xml`.
- `llms.txt` — ملخص منظم لمحركات البحث بالذكاء الاصطناعي (GEO/AEO).
- `manifest.webmanifest` — إعدادات PWA كاملة باللغة العربية RTL والاختصارات والأيقونات.
- `_redirects` و `_headers` — صيغة Netlify / Cloudflare Pages لتحويل الروابط القديمة (`301`) وضبط رؤوس الأمان والكاش و`X-Robots-Tag: noindex, follow` لـ `/work.html`.

## قائمة التحقق بعد الرفع إلى النطاق `https://js.msbx.me/`
1. أضف الموقع إلى **Google Search Console** وأرسل `https://js.msbx.me/sitemap.xml`.
2. افحص الصفحة الرئيسية وأحد المشاريع في **Rich Results Test** للتأكد من صحة `@graph` و`BreadcrumbList` و`Logo`.
3. شغّل **PageSpeed Insights** (الهاتف والحاسوب) وراقب `LCP` و`CLS` و`INP`.
4. اختبر معاينة الرابط عبر **Facebook Sharing Debugger** أو واتساب أو X للتأكد من ظهور `og-image.jpg` و`og-{slug}.jpg`.
5. تحقق من استجابة `200` لمسارات `/project/{slug}/` واستجابة `404` لرابط غير موجود.
6. إذا كانت منصة الاستضافة ليست Netlify أو Cloudflare Pages (مثل Vercel أو Nginx)، طبّق قواعد مماثلة لملفي `_redirects` و`_headers`.
