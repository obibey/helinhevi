document.body.classList.add('has-js')

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const canPoint = matchMedia('(hover: hover) and (pointer: fine)')
const menu = document.querySelector('.menu-toggle')
const navigation = document.querySelector('.site-nav')
const header = document.querySelector('.site-header')
const languageSwitch = document.querySelector('.language-switch')
const languageSummary = languageSwitch.querySelector('summary')

function setupHeaderFade() {
  const min = .42
  const max = .94
  const scrollPosition = () => Math.max(0, Math.min(
    window.scrollY,
    document.documentElement.scrollHeight - window.innerHeight,
  ))
  let lastY = scrollPosition()
  let opacity = lastY === 0 ? max : Math.max(min, max - lastY / 230)
  let frame = 0

  function update() {
    const y = scrollPosition()
    opacity = y === 0 ? max : Math.max(min, Math.min(max, opacity + (lastY - y) / 230))
    header.style.setProperty('--header-opacity', opacity.toFixed(3))
    lastY = y
    frame = 0
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  update()
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('pageshow', schedule)
}

setupHeaderFade()

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? menu.dataset.close : menu.dataset.open)
  navigation.classList.toggle('open', open)
}

menu.addEventListener('click', () => {
  languageSwitch.open = false
  setMenu(menu.getAttribute('aria-expanded') === 'false')
})
languageSummary.addEventListener('click', () => setMenu(false))
languageSwitch.querySelectorAll('a').forEach((link) => {
  const baseHref = link.getAttribute('href')
  function retainFragment() { link.href = baseHref + location.hash }
  link.addEventListener('focus', retainFragment)
  link.addEventListener('pointerenter', retainFragment)
  link.addEventListener('click', retainFragment)
})
document.addEventListener('click', (event) => {
  if (!languageSwitch.contains(event.target)) languageSwitch.open = false
})
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  if (languageSwitch.open) {
    languageSwitch.open = false
    languageSummary.focus()
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})

function setFilter(group, value) {
  for (const button of group.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === value))
  }
}

function setupHomepage() {
  const hero = document.querySelector('.hero')
  const sectionLinks = [...navigation.querySelectorAll('[data-section-link]')]
  const sections = sectionLinks.map(link => document.querySelector(link.hash))
  const newsGroup = document.querySelector('[data-filter-group="news"]')
  const newsGrid = document.querySelector('.news-grid')
  const newsList = newsGrid.querySelector('.news-list')
  const newsFeature = newsGrid.querySelector('.news-feature')
  const newsCards = [...newsGrid.querySelectorAll('[data-news-type]')]
  const newsStatus = document.querySelector('[data-news-status]')

  let scrollPending = false
  function markSection() {
    const marker = header.offsetHeight + window.innerHeight * .28
    let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker)
    const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2
    if (atBottom) active = sections.length - 1
    sectionLinks.forEach((link, index) => {
      if (index === Math.max(0, active)) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    scrollPending = false
  }
  function scheduleSection() {
    if (scrollPending) return
    scrollPending = true
    requestAnimationFrame(markSection)
  }
  addEventListener('scroll', scheduleSection, { passive: true })
  addEventListener('resize', scheduleSection)
  markSection()

  newsGroup.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]')
    if (!button) return
    const filter = button.dataset.filter
    setFilter(newsGroup, filter)
    let visible = 0
    for (const card of newsCards) {
      card.hidden = filter !== 'all' && filter !== card.dataset.newsType
      if (!card.hidden) visible++
    }
    newsGrid.classList.toggle('no-feature', newsFeature.hidden)
    newsList.hidden = ![...newsList.children].some(card => !card.hidden)
    const template = visible === 1 ? newsStatus.dataset.one : newsStatus.dataset.many
    newsStatus.textContent = template.replace('{count}', visible)
    scheduleSection()
  })

  hero.addEventListener('pointermove', (event) => {
    if (!canPoint.matches || reducedMotion.matches) return
    const bounds = hero.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - .5) * -13
    const y = ((event.clientY - bounds.top) / bounds.height - .5) * -9
    hero.style.setProperty('--photo-x', `${x}px`)
    hero.style.setProperty('--photo-y', `${y}px`)
  })
  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--photo-x')
    hero.style.removeProperty('--photo-y')
  })

  setupCarousel()
  const copyButton = document.querySelector('[data-copy]')
  const copyStatus = document.querySelector('.copy-status')
  const copyLabel = copyButton.dataset.label
  let copyTimeout
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copy)
      copyButton.classList.add('copied')
      copyButton.dataset.label = copyButton.dataset.copied
      copyStatus.textContent = copyButton.dataset.success
      clearTimeout(copyTimeout)
      copyTimeout = setTimeout(() => {
        copyButton.classList.remove('copied')
        copyButton.dataset.label = copyLabel
        copyStatus.textContent = ''
      }, 2200)
    } catch {
      const email = document.querySelector('.email-line a')
      const range = document.createRange()
      range.selectNodeContents(email)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copyStatus.textContent = copyButton.dataset.fallback
    }
  })
}

function setupCarousel() {
  const strip = document.querySelector('.release-strip')
  const previous = document.querySelector('[data-carousel="prev"]')
  const next = document.querySelector('[data-carousel="next"]')
  const progress = document.querySelector('.carousel-progress')

  function updateControls() {
    const maximum = Math.max(0, strip.scrollWidth - strip.clientWidth)
    const current = Math.min(maximum, Math.max(0, strip.scrollLeft))
    const ratio = strip.clientWidth / strip.scrollWidth
    previous.disabled = current <= 2
    next.disabled = current >= maximum - 2
    progress.style.setProperty('--bar-width', `${ratio * 100}%`)
    progress.style.setProperty('--bar-left', `${current / strip.scrollWidth * 100}%`)
  }

  function move(direction) {
    const first = strip.firstElementChild
    const gap = parseFloat(getComputedStyle(strip).columnGap)
    strip.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: reducedMotion.matches ? 'instant' : 'smooth' })
  }

  previous.addEventListener('click', () => move(-1))
  next.addEventListener('click', () => move(1))
  strip.addEventListener('keydown', (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (event.target !== strip || !direction) return
    event.preventDefault()
    move(direction)
  })

  let dragStart = null
  let dragged = false
  strip.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    dragStart = { id: event.pointerId, x: event.clientX, scroll: strip.scrollLeft }
    dragged = false
  })
  strip.addEventListener('dragstart', (event) => event.preventDefault())
  addEventListener('pointermove', (event) => {
    if (!dragStart || event.pointerId !== dragStart.id) return
    const delta = event.clientX - dragStart.x
    if (!dragged && Math.abs(delta) > 8) {
      dragged = true
      strip.classList.add('dragging')
      strip.setPointerCapture(event.pointerId)
    }
    if (dragged) strip.scrollLeft = dragStart.scroll - delta
  }, { passive: true })

  function endDrag(event) {
    if (!dragStart || event.pointerId !== dragStart.id) return
    dragStart = null
    strip.classList.remove('dragging')
  }
  addEventListener('pointerup', endDrag)
  addEventListener('pointercancel', endDrag)
  strip.addEventListener('click', (event) => {
    if (!dragged || event.detail === 0) return
    dragged = false
    event.preventDefault()
    event.stopPropagation()
  }, true)
  strip.addEventListener('scroll', updateControls, { passive: true })
  new ResizeObserver(updateControls).observe(strip)
  updateControls()
}

function setupArchive() {
  const group = document.querySelector('[data-filter-group="archive"]')
  const choices = [...document.querySelectorAll('[data-release-choice]')]
  const details = [...document.querySelectorAll('[data-release-detail]')]
  const empty = document.querySelector('.archive-empty')
  let currentFilter = 'all'
  let currentId = ''

  function show(filter, requested, updateUrl = true) {
    currentFilter = filter
    setFilter(group, filter)
    const available = choices.filter(choice => filter === 'all' || choice.dataset.releaseType === filter)
    const selected = available.find(choice => choice.dataset.releaseChoice === requested) ?? available[0]
    currentId = selected?.dataset.releaseChoice ?? ''
    for (const choice of choices) {
      choice.hidden = !available.includes(choice)
      if (choice === selected) choice.setAttribute('aria-current', 'true')
      else choice.removeAttribute('aria-current')
    }
    for (const detail of details) detail.hidden = detail.dataset.releaseDetail !== currentId
    empty.hidden = Boolean(currentId)
    if (updateUrl) {
      const hash = currentId ? `#${currentId}` : ''
      if (window.location.hash !== hash) history.pushState(null, '', `${location.pathname}${location.search}${hash}`)
    }
  }

  group.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]')
    if (button) show(button.dataset.filter, currentId)
  })

  document.querySelector('.archive-index').addEventListener('click', (event) => {
    const choice = event.target.closest('[data-release-choice]')
    if (!choice || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    show(currentFilter, choice.dataset.releaseChoice)
  })

  function syncArchive() {
    const id = location.hash.slice(1)
    show('all', id, false)
  }
  addEventListener('popstate', syncArchive)
  addEventListener('hashchange', syncArchive)
  syncArchive()
}

function setupPhotos() {
  const dialog = document.querySelector('.photo-dialog')
  if (typeof dialog.showModal !== 'function') return
  const photo = dialog.querySelector('img')
  const caption = dialog.querySelector('#photo-caption')

  for (const link of document.querySelectorAll('[data-photo-open]')) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      photo.src = link.href
      caption.textContent = link.querySelector('img').alt
      dialog.showModal()
    })
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
}

for (const icon of document.querySelectorAll('.magnet')) {
  icon.addEventListener('pointermove', (event) => {
    if (!canPoint.matches || reducedMotion.matches) return
    const bounds = icon.getBoundingClientRect()
    icon.style.setProperty('--mx', `${(event.clientX - bounds.left - bounds.width / 2) * .23}px`)
    icon.style.setProperty('--my', `${(event.clientY - bounds.top - bounds.height / 2) * .23}px`)
  })
  icon.addEventListener('pointerleave', () => {
    icon.style.removeProperty('--mx')
    icon.style.removeProperty('--my')
  })
}

if (document.body.dataset.page === 'home') setupHomepage()
if (document.body.dataset.page === 'diskograf') setupArchive()
if (document.body.dataset.page === 'photos') setupPhotos()
