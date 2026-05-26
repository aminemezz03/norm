(function () {
  function setLang(lang, btn) {
    document.body.className = 'lang-' + lang;
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    document.documentElement.setAttribute('lang', lang === 'fr' ? 'fr' : lang === 'dar' ? 'ar' : 'ar');
  }

  function handleSubmit(e) {
    e.preventDefault();
    var wrap = document.getElementById('form-wrap');
    var s = document.getElementById('success');
    if (wrap) wrap.style.display = 'none';
    if (s) s.style.display = 'block';
  }

  window.setLang = setLang;
  window.handleSubmit = handleSubmit;

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      var target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    },
    { threshold: 0.1 },
  );

  document.querySelectorAll('.feat-card, .proof-stat, .pain-item').forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
})();
