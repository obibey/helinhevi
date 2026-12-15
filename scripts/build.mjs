import { createHash } from 'node:crypto'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { platforms, releases, news, photos, videos } from './catalog.mjs'
import { icons } from './icons.mjs'
import { locales, pageUrl } from './locales.mjs'

const origin = 'https://helinhevi.netlify.app'
const pages = ['home', 'photos', 'videos', 'about', 'diskograf']
const homeSections = { home: 'ana-sayfa', news: 'haberler', music: 'muzik', contact: 'iletisim' }
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
))
const image = (file, alt = '', attrs = '') => `<img src="/assets/${file}" alt="${escape(alt)}" ${attrs}>`
const assetVersions = Object.fromEntries(await Promise.all(
  ['fonts.css', 'site.css', 'site.js'].map(async (file) => {
    const bytes = await readFile(`public/assets/${file}`)
    return [file, createHash('sha256').update(bytes).digest('hex').slice(0, 12)]
  }),
))
const versionedAsset = (file) => `/assets/${file}?v=${assetVersions[file]}`
const external = 'target="_blank" rel="noopener noreferrer"'
const lazy = 'loading="lazy" decoding="async"'
const titleLabel = (label) => `<span class="eyebrow"><i></i>${escape(label)}</span>`
const titleParts = (parts) => parts.length === 1
  ? `<em>${escape(parts[0])}</em>`
  : `${escape(parts[0])} <em>${escape(parts[1])}</em>`

function platformLinks(links, title = '', labeled = false) {
  return Object.entries(links).map(([id, url]) => {
    const { name } = platforms[id]
    return `<a class="icon-link magnet${labeled ? ' icon-label' : ''}" href="${escape(url)}" ${external}
      aria-label="${escape(title ? `${title} · ${name}` : name)}" data-label="${name}">
      ${icons[id]}${labeled ? `<span>${name}</span>` : ''}</a>`
  }).join('')
}

const artistLinks = Object.fromEntries(Object.entries(platforms).map(([key, value]) => [key, value.url]))

function header(page, lang, t) {
  const links = ['photos', 'videos', 'home', 'news', 'music', 'contact', 'about', 'diskograf'].map((key) => {
    const section = homeSections[key]
    const url = section ? `${page === 'home' ? '' : pageUrl(t, 'home')}#${section}` : pageUrl(t, key)
    const current = page === key ? ` aria-current="${section ? 'location' : 'page'}"` : ''
    return `<a href="${url}"${section ? ' data-section-link' : ''}${current}>${t.nav[key]}</a>`
  }).join('')
  const languages = Object.entries(locales).map(([code, locale]) => (
    `<a href="${pageUrl(locale, page)}" lang="${code}" hreflang="${code}"${lang === code ? ' aria-current="true"' : ''}>${locale.name}</a>`
  )).join('')
  return `<header class="site-header">
    <button class="menu-toggle icon-link" type="button" aria-controls="site-nav" aria-expanded="false"
      aria-label="${t.menuOpen}" data-open="${t.menuOpen}" data-close="${t.menuClose}">${icons.menu}${icons.close}</button>
    <nav id="site-nav" class="site-nav" aria-label="${t.menu}">
      ${links}<span class="shop-disabled" aria-disabled="true">${t.nav.shop}</span>
    </nav>
    <details class="language-switch">
      <summary aria-label="${t.language} · ${t.name}">${icons.globe}<span>${t.short}</span>${icons.chevron}</summary>
      <div class="language-options">${languages}</div>
    </details>
  </header>`
}

const signature = `<span class="divider-signature"><span>Helin <em>Hevi</em></span>${icons.mark}</span>`
const divider = `<div class="sound-divider" aria-hidden="true">
  <span class="divider-wave"><i></i><i></i><i></i><i></i></span>
  ${signature}
  <span class="divider-wave"><i></i><i></i><i></i><i></i></span>
</div>`

function footer(t) {
  return `<footer class="site-footer wrap">
    <a class="brand" href="${pageUrl(t, 'home')}" aria-label="Helin Hevi · ${t.nav.home}"><span>HELIN HEVI</span></a>
    <a class="back-top" href="#top">${t.backTop} ${icons.up}</a>
  </footer>`
}

function document(page, lang, t, content) {
  const pathname = pageUrl(t, page)
  const title = page === 'home' ? 'Helin Hevi' : `${t.nav[page]} | Helin Hevi`
  const description = t.descriptions[page]
  const alternates = Object.entries(locales).map(([code, locale]) => (
    `<link rel="alternate" hreflang="${code}" href="${origin}${pageUrl(locale, page)}">`
  )).join('\n  ')
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#110c14">
  <meta name="description" content="${escape(description)}">
  <title>${title}</title>
  <link rel="canonical" href="${origin}${pathname}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${origin}${pageUrl(locales.tr, page)}">
  <link rel="icon" href="/assets/favicon.png" type="image/png">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${origin}${pathname}">
  <meta property="og:locale" content="${t.og}">
  <meta property="og:image" content="${origin}/assets/share.webp">
  <link rel="stylesheet" href="${versionedAsset('fonts.css')}">
  <link rel="stylesheet" href="${versionedAsset('site.css')}">
  ${page === 'home' ? '<link rel="preload" as="image" href="/assets/hero.webp">' : ''}
  <script type="module" src="${versionedAsset('site.js')}"></script>
</head>
<body id="top" data-page="${page}">
  <a href="#main" class="skip">${t.skip}</a>
  ${header(page, lang, t)}
  ${content}
  ${footer(t)}
</body>
</html>
`
}

function formatDate(date, lang) {
  return new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}

function newsCard(item, t, lang, feature = false) {
  const [label, description, action] = t.news[item.id]
  const link = item.url ?? `${pageUrl(t, 'diskograf')}#${item.release}`
  return `<article class="news-card${feature ? ' news-feature' : ''}" data-news-type="${item.type}">
    <a href="${escape(link)}" ${item.url ? external : ''} aria-label="${escape(`${item.title} · ${action}`)}">
      <div class="news-image">${image(item.image, '', lazy)}</div>
      <div class="news-copy">
        <span class="news-meta">${label}<span></span><time datetime="${item.date}">${formatDate(item.date, lang)}</time></span>
        <h3>${escape(item.title)}</h3>
        <p>${escape(description)}</p>
      </div>
      <span class="news-arrow">${icons.external}</span>
    </a>
  </article>`
}

function releaseCard(release, t) {
  const link = `${pageUrl(t, 'diskograf')}#${release.id}`
  return `<article class="release-card">
    <a class="release-cover" href="${link}" aria-label="${escape(`${release.title} · ${t.nav.diskograf}`)}">
      ${image(release.image, t.cover.replace('{title}', release.title), 'width="800" height="800" fetchpriority="low" decoding="async"')}
      <span aria-hidden="true">${icons.external}</span>
    </a>
    <div class="release-meta"><span>${t.type[release.type]}</span><time datetime="${release.date}">${release.date.slice(0, 4)}</time></div>
    <h3><a href="${link}">${escape(release.title)}</a></h3>
    <div class="release-platforms">${platformLinks(release.links, release.title)}</div>
  </article>`
}

function filters(id, label, values) {
  return `<div class="filters" role="group" aria-label="${label}" data-filter-group="${id}">${values.map(([key, label], index) => (
    `<button type="button" class="filter" data-filter="${key}" aria-pressed="${index === 0}">${label}</button>`
  )).join('')}</div>`
}

function home(t, lang) {
  return `<main id="main">
  <section id="ana-sayfa" class="hero" aria-labelledby="artist-name">
    <div class="hero-image">${image('hero.webp', t.portrait, 'width="1000" height="1500" fetchpriority="high"')}</div>
    <div class="hero-rings" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="hero-inner wrap">
      <div class="hero-copy"><h1 id="artist-name">Helin <em>Hevi</em></h1></div>
      <div class="social-orbit" aria-label="${t.heroSocial}">
        <div class="orbit-line" aria-hidden="true"></div>
        ${platformLinks(artistLinks)}
      </div>
      <a class="scroll-cue" href="#haberler" aria-label="${t.nav.news}"><span>${t.nav.news}</span>${icons.down}</a>
    </div>
  </section>
  ${divider}
  <section id="haberler" class="news-section wrap" aria-labelledby="news-title">
    <div class="section-heading">
      <h2 id="news-title">${titleParts(t.latestNews)}</h2>
      ${filters('news', t.newsCategory, [['all', t.all], ['concert', t.eventFilter], ['release', t.releaseFilter], ['share', t.shareFilter]])}
    </div>
    <div class="news-grid">
      ${newsCard(news[1], t, lang, true)}
      <div class="news-list">${[news[0], news[2], news[3]].map(item => newsCard(item, t, lang)).join('')}</div>
    </div>
    <p class="filter-status visually-hidden" role="status" data-news-status
      data-one="${escape(t.newsCount[0])}" data-many="${escape(t.newsCount[1])}"></p>
  </section>
  <section id="muzik" class="music-section" aria-labelledby="music-title">
    <div class="wrap">
      <div class="section-heading">
        <h2 id="music-title">${titleParts(t.latestMusic)}</h2>
        <a class="text-link" href="${pageUrl(t, 'diskograf')}">${t.openArchive} ${icons.external}</a>
      </div>
      <div class="release-carousel">
        <div id="release-strip" class="release-strip" tabindex="0" aria-label="${t.recentTracks}">
          ${releases.slice(0, 6).map(release => releaseCard(release, t)).join('')}
        </div>
        <div class="carousel-controls">
          <div class="carousel-progress" aria-hidden="true"><i></i></div>
          <button class="icon-link" type="button" data-carousel="prev" aria-controls="release-strip" aria-label="${t.prevRelease}">${icons.left}</button>
          <button class="icon-link" type="button" data-carousel="next" aria-controls="release-strip" aria-label="${t.nextRelease}">${icons.right}</button>
        </div>
      </div>
    </div>
  </section>
  <section id="iletisim" class="contact-section" aria-labelledby="contact-title">
    <div class="wrap contact-inner">
      <div class="contact-copy">
        <h2 id="contact-title"><em>${t.nav.contact}</em></h2>
        <p>${t.contactText}</p>
        <div class="email-line">
          <a href="mailto:info@helinhevi.com">info@helinhevi.com ${icons.external}</a>
          <button class="icon-link" type="button" data-copy="info@helinhevi.com" data-label="${t.copy}" aria-label="${t.copyLabel}"
            data-copied="${t.copied}" data-success="${t.copySuccess}" data-fallback="${t.copyFallback}">${icons.copy}${icons.check}</button>
          <span class="copy-status visually-hidden" role="status"></span>
        </div>
      </div>
      <div class="contact-socials" aria-label="${t.social}">${platformLinks(artistLinks)}</div>
    </div>
  </section>
</main>`
}

function about(t) {
  return `<main id="main" class="subpage about-page wrap">
    <div class="about-photo">${image('about.webp', t.portrait, 'width="640" height="640" fetchpriority="high"')}</div>
    <div class="about-copy">
      <h1><em>${t.nav.about}</em></h1>
      ${t.bio.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}
    </div>
  </main>`
}

function archiveEntry(release, index, t) {
  return `<a href="#${release.id}" class="archive-entry" data-release-choice="${release.id}" data-release-type="${release.type}"${index === 0 ? ' aria-current="true"' : ''}>
    ${image(release.image, '', 'width="800" height="800"')}
    <span><strong>${escape(release.title)}</strong><small>${t.type[release.type]} · ${release.date.slice(0, 4)}</small></span>${icons.right}
  </a>`
}

function archiveDetail(release, t, lang) {
  return `<article id="${release.id}" class="archive-detail" data-release-detail="${release.id}">
    <div class="archive-art">${image(release.image, t.cover.replace('{title}', release.title), 'width="800" height="800"')}</div>
    <div class="archive-copy">
      ${titleLabel(t.type[release.type])}
      <h2>${escape(release.title)}</h2>
      <p>${escape(release.artist)}</p>
      <div class="archive-date"><time datetime="${release.date}">${formatDate(release.date, lang)}</time> <span>·</span> ${escape(release.label)}</div>
      <div class="archive-platforms" aria-label="${t.platforms}">${platformLinks(release.links, release.title, true)}</div>
    </div>
  </article>`
}

function diskograf(t, lang) {
  return `<main id="main" class="subpage archive-page wrap">
    <div class="section-heading">
      <h1><em>${t.nav.diskograf}</em></h1>
      ${filters('archive', t.archiveFilter, [['all', t.all], ['single', t.solo], ['collab', t.duets], ['album', t.albums]])}
    </div>
    <div class="archive-layout">
      <div class="archive-index" aria-label="${t.releases}">${releases.map((release, index) => archiveEntry(release, index, t)).join('')}</div>
      <div class="archive-details">${releases.map(release => archiveDetail(release, t, lang)).join('')}</div>
      <p class="archive-empty" role="status" hidden>${t.noAlbums}</p>
    </div>
  </main>`
}

function photoCard(item, t) {
  const caption = t.photos[item.id]
  return `<figure class="photo-card">
    <a class="media-image" href="/assets/${item.image}" data-photo-open aria-label="${escape(`${t.photoOpen} · ${caption}`)}">
      ${image(item.image, caption, `width="${item.width}" height="${item.height}" ${lazy}`)}
      <span class="media-icon">${icons.expand}</span>
    </a>
    <figcaption><span>${escape(caption)}</span>
      <a href="${escape(item.url)}" ${external} aria-label="${t.imageSource} · ${item.source}">${item.source}</a>
    </figcaption>
  </figure>`
}

function photoPage(t) {
  const groups = Object.entries(t.photoGroups).map(([group, title]) => `<section class="media-group" aria-labelledby="${group}">
    <h2 id="${group}">${title}</h2>
    <div class="photo-grid photo-grid--${group}">${photos.filter(item => item.group === group).map(item => photoCard(item, t)).join('')}</div>
  </section>`).join('')
  return `<main id="main" class="subpage media-page wrap">
    <h1><em>${t.nav.photos}</em></h1>
    ${groups}
    <dialog class="photo-dialog" aria-labelledby="photo-caption">
      <form method="dialog"><button type="submit" class="icon-link" aria-label="${t.photoClose}">${icons.close}</button></form>
      <img alt="">
      <p id="photo-caption"></p>
    </dialog>
  </main>`
}

function videoCard(item, t) {
  return `<article class="video-card">
    <a href="${escape(item.url)}" ${external} aria-label="${escape(`${t.watch} · ${item.title}`)}">
      <div class="media-image">
        ${image(item.image, '', lazy)}
        <span class="media-icon">${icons.play}</span>
      </div>
      <div class="video-copy">
        <h3>${escape(item.title)}</h3>
        <p>${escape(t.videos[item.id])}</p>
        <span>${t.watch}</span>
      </div>
    </a>
  </article>`
}

function videoPage(t) {
  return `<main id="main" class="subpage media-page wrap">
    <h1><em>${t.nav.videos}</em></h1>
    ${Object.entries(t.videoGroups).map(([group, title]) => `<section class="media-group" aria-labelledby="${group}">
      <h2 id="${group}">${title}</h2>
      <div class="video-grid">${videos.filter(item => item.group === group).map(item => videoCard(item, t)).join('')}</div>
    </section>`).join('')}
  </main>`
}

const renderers = { home, about, diskograf, photos: photoPage, videos: videoPage }

await rm('dist', { recursive: true, force: true })
await cp('public', 'dist', { recursive: true })

const paths = []
for (const [lang, t] of Object.entries(locales)) {
  for (const page of pages) {
    const url = pageUrl(t, page)
    const directory = `dist${url}`
    await mkdir(directory, { recursive: true })
    await writeFile(`${directory}index.html`, document(page, lang, t, renderers[page](t, lang)))
    paths.push(url)
  }
}

const legacyAbout = pageUrl(locales.tr, 'about')
await mkdir('dist/about/', { recursive: true })
await Promise.all([
  writeFile('dist/about/index.html', `<!doctype html><html lang="tr"><meta charset="utf-8"><title>Hakkında | Helin Hevi</title><link rel="canonical" href="${origin}${legacyAbout}"><meta http-equiv="refresh" content="0;url=${legacyAbout}"><a href="${legacyAbout}">Hakkında</a></html>\n`),
  writeFile('dist/_redirects', `/about/ ${legacyAbout} 301!\n`),
  writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`),
  writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`),
])
