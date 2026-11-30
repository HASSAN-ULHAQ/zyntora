// Zyntora Studio - page behaviour.
// Rule: content must never depend on JavaScript to be visible.

var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Image fallback (works even if the image failed before this script ran) ---------- */
function attachFallback(img) {
  function swap() {
    if (!img.parentNode) return;
    var box = document.createElement('div');
    box.className = (img.className + ' img-fallback').trim();
    box.textContent = img.dataset.fallback || img.alt || '';
    img.replaceWith(box);
  }
  if (img.complete && img.naturalWidth === 0 && img.currentSrc !== '') swap();
  else img.addEventListener('error', swap, { once: true });
}
document.querySelectorAll('img[data-fallback]').forEach(attachFallback);

/* ---------- Preloader ---------- */
(function () {
  var pre = document.getElementById('preloader');
  var count = document.getElementById('preCount');
  if (!pre) return;
  var finished = false;
  function finish() {
    if (finished) return; finished = true;
    pre.classList.add('done');
    setTimeout(function () { pre.remove(); }, 1000);
  }
  if (reduceMotion) { pre.remove(); return; }
  var start = null;
  function tick(ts) {
    if (start === null) start = ts;
    var p = Math.min((ts - start) / 1100, 1);
    count.textContent = String(Math.round(p * 100)).padStart(2, '0');
    if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 150);
  }
  requestAnimationFrame(tick);
  setTimeout(finish, 2600); // safety net
})();

/* ---------- Navbar, progress bar, mobile menu ---------- */
(function () {
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progress');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 20);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var menu = document.getElementById('menu');
  document.querySelectorAll('#menu .nav-link, #menu .btn').forEach(function (a) {
    a.addEventListener('click', function () {
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });
})();

/* ---------- Services: hover preview (desktop) + pre-select the contact form ---------- */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.svc-item'));
  var pv = document.getElementById('svcPreview');
  var capTitle = document.getElementById('capTitle');
  var capNum = document.getElementById('capNum');
  var select = document.getElementById('service');
  if (!items.length) return;

  if (pv) {
    var cap = pv.querySelector('.svc-cap');
    items.forEach(function (li) {
      var img = new Image();
      img.className = 'pv-media';
      img.alt = li.dataset.alt || li.dataset.title;
      img.loading = 'lazy';
      img.dataset.fallback = li.dataset.title;
      img.src = li.dataset.img;
      pv.insertBefore(img, cap);
      attachFallback(img);
    });

    var current = -1;
    function activate(i) {
      if (i === current) return;
      current = i;
      var media = pv.querySelectorAll('.pv-media');
      media.forEach(function (m, idx) { m.classList.toggle('on', idx === i); });
      items.forEach(function (li, idx) { li.classList.toggle('active', idx === i); });
      capTitle.textContent = items[i].dataset.title;
      capNum.textContent = String(i + 1).padStart(2, '0') + ' / ' + items.length;
    }
    items.forEach(function (li, i) {
      li.addEventListener('mouseenter', function () { activate(i); });
      li.addEventListener('focusin', function () { activate(i); });
    });
    activate(0);
  }

  document.querySelectorAll('.svc-link').forEach(function (a) {
    a.addEventListener('click', function () {
      var wanted = a.dataset.service;
      if (!select || !wanted) return;
      Array.prototype.forEach.call(select.options, function (o) { if (o.text === wanted) select.value = o.value || o.text; });
      select.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
})();

/* ---------- Counters (final value is already in the HTML) ---------- */
(function () {
  var els = document.querySelectorAll('.count');
  if (!els.length || reduceMotion || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      obs.unobserve(e.target);
      var el = e.target, to = parseInt(el.dataset.to, 10), t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / 1400, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step); else el.textContent = to;
      }
      el.textContent = '0';
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();

/* ---------- Work filter ---------- */
(function () {
  var chips = document.querySelectorAll('.chip');
  var cards = document.querySelectorAll('.work-item');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      var f = chip.dataset.filter;
      cards.forEach(function (card) {
        var show = f === 'all' || card.dataset.cat.split(' ').indexOf(f) !== -1;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });
})();

/* ---------- Slide-up reveal (opacity is never touched, so nothing can stay invisible) ---------- */
(function () {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    els.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  els.forEach(function (el) { io.observe(el); });
  setTimeout(function () { els.forEach(function (el) { el.classList.add('in'); }); }, 4000);
})();

/* ---------- Contact form ---------- */
(function () {
  var form = document.getElementById('contactForm');
  var statusEl = document.getElementById('formStatus');
  if (!form) return;
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(field, msg) {
    form.querySelector('.field-error[data-for="' + field + '"]').textContent = msg;
    form.elements[field].classList.toggle('invalid', Boolean(msg));
  }
  function validate() {
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var service = form.elements.service.value;
    var message = form.elements.message.value.trim();
    setError('name', name.length < 2 ? 'Please enter your name.' : '');
    setError('email', !emailRe.test(email) ? 'Please enter a valid email address.' : '');
    setError('service', !service ? 'Please choose a service.' : '');
    setError('message', message.length < 10 ? 'Please write at least 10 characters.' : '');
    return name.length >= 2 && emailRe.test(email) && !!service && message.length >= 10;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusEl.className = 'form-status';
    if (!validate()) {
      statusEl.textContent = 'Please fix the highlighted fields.';
      statusEl.classList.add('bad');
      return;
    }
    // No backend yet: this opens the visitor's email app with the message filled in.
    // Swap this block for Formspree / EmailJS / your own endpoint when you are ready.
    var subject = encodeURIComponent('New project enquiry: ' + form.elements.service.value);
    var body = encodeURIComponent('Name: ' + form.elements.name.value.trim() + '\nEmail: ' + form.elements.email.value.trim() + '\n\n' + form.elements.message.value.trim());
    window.location.href = 'mailto:hello@zyntora.studio?subject=' + subject + '&body=' + body;
    statusEl.textContent = 'Thanks! Your email app should open with the message ready to send.';
    statusEl.classList.add('ok');
    form.reset();
  });

  form.querySelectorAll('input, select, textarea').forEach(function (el) {
    el.addEventListener('input', function () { setError(el.name, ''); });
  });
})();

document.getElementById('year').textContent = new Date().getFullYear();