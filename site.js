/*
  SITE.JS: the small bits of behaviour shared by every page.
  Lines starting with // and text between slash-star and star-slash are notes only.
  What this file does, in order:
    1. Header shadow when you scroll
    2. Mobile "Menu" button and the About/Services drop-downs
    3. Sections fading in as you scroll
    4. Footer year updates itself
    5. Services page: opens the right service when you arrive from a menu link
    6. Contact form: sends the enquiry and shows the thank-you message
    7. Insights page: the filter buttons
  You should rarely need to edit this file to change words or photos. Those live in the .html files.
*/
(function () {
  document.documentElement.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('.site-header');
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('primary-nav');
    var groups = document.querySelectorAll('.menu-group');
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1041px)');

    // Header shadow once the page scrolls
    function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Mobile menu: the "Menu" button opens and closes the link list on phones.
    // Tapping a link or pressing Escape closes it again.
    function closeMenu() {
      if (nav) nav.classList.remove('open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      groups.forEach(function (g) { g.removeAttribute('open'); });
    }
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    }

    // Services menu: opens on hover on desktop, tap on touch screens
    groups.forEach(function (g) {
      var t;
      g.addEventListener('mouseenter', function () { if (!canHover.matches) return; clearTimeout(t); g.setAttribute('open', ''); });
      g.addEventListener('mouseleave', function () { if (!canHover.matches) return; t = setTimeout(function () { g.removeAttribute('open'); }, 150); });
    });
    document.addEventListener('click', function (e) {
      groups.forEach(function (g) { if (!g.contains(e.target)) g.removeAttribute('open'); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    // Reveal content as it scrolls into view. Anything marked data-reveal in the HTML fades in;
    // items inside data-stagger fade in one after another.
    var targets = document.querySelectorAll('[data-reveal], .timeline');
    targets.forEach(function (el) { el.classList.add('reveal'); });
    document.querySelectorAll('[data-stagger]').forEach(function (wrap) {
      Array.prototype.forEach.call(wrap.children, function (el, i) {
        el.setAttribute('data-reveal', '');
        el.classList.add('reveal');
        el.style.transitionDelay = (i * 0.08) + 's';
      });
    });
    document.querySelectorAll('.timeline .step').forEach(function (el, i, all) {
      var idx = Array.prototype.indexOf.call(el.parentNode.querySelectorAll('.step'), el);
      el.style.transitionDelay = (0.15 + idx * 0.12) + 's';
    });
    var all = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      all.forEach(function (el) { io.observe(el); });
    } else {
      all.forEach(function (el) { el.classList.add('in'); });
    }

    // Year in footer: fills in the current year, so the copyright line never goes out of date.
    document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  });
})();

// Services: open the matching "How we support" when arriving from a menu link
(function () {
  function openFromHash() {
    var id = (location.hash || '').slice(1); if (!id) return;
    var sec = document.getElementById(id); if (!sec) return;
    var d = sec.querySelector('details.svc-more'); if (d) d.open = true;
  }
  openFromHash(); window.addEventListener('hashchange', openFromHash);
})();

// Enquiry form: send to Web3Forms and show the thank-you panel in place
// The form itself is in contact.html (id="enquiry-form"). When someone presses Send, this code
// sends their details to Web3Forms, a free service that emails them to the address set up in
// your Web3Forms account (linked by the access_key in contact.html). If it works, the
// "Thank you" panel shows; if not, an error message shows. A hidden "botcheck" box catches spam bots.
(function () {
  var form = document.getElementById('enquiry-form'); if (!form) return;
  var ok = document.getElementById('form-success'), err = document.getElementById('form-error');
  var btn = form.querySelector('button[type="submit"]'), label = btn ? btn.innerHTML : '';
  function done(name) {
    var n = (name || '').trim().split(/\s+/)[0];
    form.querySelector('.success-name').textContent = n ? ', ' + n : '';
    form.classList.add('is-sent'); ok.hidden = false; form.reset();
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (err) err.hidden = true;
    if (form.botcheck && form.botcheck.checked) return;
    var name = form.elements.name ? form.elements.name.value : '';
    if (form.hasAttribute('data-demo')) { done(name); return; }
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    var data = new FormData(form); data.delete('redirect');
    fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res && res.success) done(name); else throw new Error(res && res.message); })
      .catch(function () { if (err) err.hidden = false; })
      .then(function () { if (btn) { btn.disabled = false; btn.innerHTML = label; } });
  });
  var again = document.getElementById('form-again');
  if (again) again.addEventListener('click', function () { ok.hidden = true; form.classList.remove('is-sent'); });
})();
// News: filter articles by audience (the filter buttons on the Insights page)
(function () {
  var bar = document.querySelector('.news-filter'); if (!bar) return;
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var f = b.getAttribute('data-filter');
    bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
    document.querySelectorAll('.news-section .news-card').forEach(function (c) { c.hidden = f !== 'all' && c.getAttribute('data-audience') !== f; });
  });
})();
