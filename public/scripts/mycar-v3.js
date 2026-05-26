;(function () {
  function applyLang(lang) {
    ;['lang-fr', 'lang-dar', 'lang-ar'].forEach(function (c) {
      document.body.classList.remove(c)
    })
    document.body.classList.add('lang-' + lang)
    document.documentElement.setAttribute('lang', lang === 'fr' ? 'fr' : 'ar')
    document.documentElement.setAttribute('dir', lang === 'fr' ? 'ltr' : 'rtl')
  }

  function handleSubmit(e) {
    e.preventDefault()
    var fw = document.getElementById('form-wrap')
    var s = document.getElementById('success')
    if (!fw || !s) return
    fw.style.cssText =
      'opacity:0;transform:translateY(-16px);transition:all 0.35s ease;pointer-events:none;'
    setTimeout(function () {
      fw.style.display = 'none'
      s.style.display = 'block'
    }, 350)
  }

  document.querySelectorAll('[data-lang-select]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = btn.getAttribute('data-lang-select')
      if (!lang) return
      applyLang(lang)
      document.querySelectorAll('[data-lang-select]').forEach(function (b) {
        b.classList.toggle('active', b === btn)
      })
    })
  })

  document.querySelector('.booking-box form')?.addEventListener('submit', handleSubmit)

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href')
      if (!href || href === '#') return
      var t = document.querySelector(href)
      if (!t) return
      e.preventDefault()
      t.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  })

  function animateCount(el, target, prefix, suffix, duration) {
    prefix = prefix || ''
    suffix = suffix || ''
    duration = duration || 1600
    var start = null
    function step(ts) {
      if (!start) start = ts
      var p = Math.min((ts - start) / duration, 1)
      var ease = 1 - Math.pow(1 - p, 3)
      el.textContent = prefix + Math.floor(ease * target) + suffix
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return
        var el = entry.target
        el.style.transitionDelay = (el.dataset.delay || 0) + 'ms'
        el.style.opacity = '1'
        el.style.transform = 'translateY(0)'
        if (el.dataset.count) {
          animateCount(el, +el.dataset.count, el.dataset.prefix || '', el.dataset.suffix || '')
        }
        if (el.id === 'sf1') el.style.width = '72%'
        if (el.id === 'sf2') el.style.width = '55%'
        if (el.id === 'sf3') el.style.width = '88%'
        if (el.id === 'occ-bar') el.style.width = '86%'
        if (el.id === 'rev-counter') animateCount(el, 47280, '', ' MAD')
        io.unobserve(el)
      })
    },
    { threshold: 0.15 },
  )

  document
    .querySelectorAll('.feat-card,.t-card,.prob-item,.sol-item,.stat-cell,.dash-card')
    .forEach(function (el, i) {
      el.style.cssText += 'opacity:0;transform:translateY(24px);transition:opacity 0.65s ease,transform 0.65s ease;'
      el.dataset.delay = String((i % 3) * 90)
      io.observe(el)
    })

  document.querySelectorAll('[data-count]').forEach(function (el) {
    io.observe(el)
  })
  ;['sf1', 'sf2', 'sf3', 'occ-bar', 'rev-counter'].forEach(function (id) {
    var el = document.getElementById(id)
    if (el) io.observe(el)
  })
})()
