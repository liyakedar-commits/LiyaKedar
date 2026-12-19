/* Page transitions (all screen sizes): a cream veil fades out once the page has
   loaded, and fades back in before following an internal link. */
(function () {
  var html = document.documentElement;
  var css = document.createElement('style');
  css.textContent = 'html::after{content:"";position:fixed;left:0;right:0;top:var(--pt-top,0px);bottom:var(--pt-bot,0px);z-index:2147483647;background:#F8F8F6;pointer-events:none;opacity:1;transition:opacity .8s cubic-bezier(.4,0,.2,1)}' +
    'html.pt-ready::after{opacity:0}' +
    'html.pt-leave::after{opacity:1;pointer-events:auto;transition:opacity .6s cubic-bezier(.4,0,.2,1)}';
  (document.head || html).appendChild(css);
  // keep the header and footer out from under the veil. The live site sets these per page
  // in its <head>; anywhere they are missing, work them out from the page name.
  (function () {
    var cs = getComputedStyle(html);
    if (cs.getPropertyValue('--pt-top').trim()) return;
    var p = location.pathname.toLowerCase();
    var file = p.split('/').pop();
    var narrow = window.matchMedia('(max-width: 700px)').matches;
    var top = 'min(80px,7.5vh)', bot = '60px';
    if (/about/.test(p)) { top = narrow ? '65px' : 'calc(min(80px,7.5vh) + 2px)'; bot = narrow ? '0px' : '66px'; }
    else if (/^home/.test(file) || ((file === '' || file === 'index.html') && !/fetch|hopp|happened|hibi|eden/.test(p))) { top = narrow ? '58px' : 'calc(min(80px,7.5vh) + 2px)'; bot = '0px'; }
    html.style.setProperty('--pt-top', top);
    html.style.setProperty('--pt-bot', bot);
  })();
  var shown = false;
  function reveal() {
    if (shown) return; shown = true;
    requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.add('pt-ready'); }); });
  }
  if (document.readyState === 'complete') setTimeout(reveal, 250);
  else window.addEventListener('load', function () { setTimeout(reveal, 250); });
  setTimeout(reveal, 3000);
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { html.classList.remove('pt-leave'); html.classList.add('pt-ready'); shown = true; }
  });
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || /^(mailto|tel):/.test(a.getAttribute('href'))) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    html.classList.remove('pt-ready'); html.classList.add('pt-leave');
    setTimeout(function () { location.href = url.href; }, 600);
  });
})();

/* Phone-only navigation: a menu button that opens the project list.
   Above 700px this script does nothing at all. */
(function () {
  var MQ = '(max-width: 700px)';
  var INK = '#0D2565', CREAM = '#F8F8F6';

  function slugMode() {
    // the published site serves slug folders; the source files end in .dc.html
    return !/\.dc\.html$/i.test(location.pathname);
  }

  function links() {
    var slug = slugMode();
    var items = [
      ['Hopp by Wix', 'Project-Hopp.dc.html', '/hopp/'],
      ['Eden Cinema', 'Project-Eden.dc.html', '/eden-cinema/'],
      ['Fetch / Guilty Pleasures', 'Project-Fetch.dc.html', '/fetch/'],
      ["Here's How It Happened", 'Project-Happened.dc.html', '/heres-how-it-happened/'],
      ['Hibi', 'Project-Hibi.dc.html', '/hibi/'],
      ['About', 'About.dc.html', '/about/']
    ];
    return items.map(function (it) { return [it[0], slug ? it[2] : it[1]]; });
  }


  // project footer hides while reading down and slides back up on a small
  // scroll up (or once the page bottom is reached)
  var footLast = 0, footAcc = 0, footHidden = false;
  function footSet(bar, hide) {
    if (hide === footHidden) return;
    footHidden = hide;
    bar.style.transition = 'translate .32s cubic-bezier(.3,0,.2,1)';
    bar.style.translate = hide ? '0 calc(100% + 4px)' : '0 0';
  }
  window.addEventListener('scroll', function () {
    var bar = document.querySelector('div[data-nav-page]');
    if (!bar) return;
    if (!window.matchMedia(MQ).matches) { bar.style.translate = ''; footHidden = false; return; }
    var y = window.scrollY, dy = y - footLast;
    footLast = y;
    var atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 40;
    if (y < 40 || atEnd) { footAcc = 0; footSet(bar, false); return; }
    if ((dy > 0) !== (footAcc > 0)) footAcc = 0;
    footAcc += dy;
    if (footAcc > 12) footSet(bar, true);
    else if (footAcc < -24) footSet(bar, false);
  }, { passive: true });

  function buildFooter() {
    var bar = document.querySelector('div[data-nav-page]');
    if (!bar || bar.querySelector('.mnav-foot')) return;
    var slug = slugMode();
    var urls = {
      hopp: ['Project-Hopp.dc.html', '/hopp/'],
      eden: ['Project-Eden.dc.html', '/eden-cinema/'],
      fetch: ['Project-Fetch.dc.html', '/fetch/'],
      happened: ['Project-Happened.dc.html', '/heres-how-it-happened/'],
      hibi: ['Project-Hibi.dc.html', '/hibi/']
    };
    var here = bar.getAttribute('data-nav-page');
    // the next project is always Hopp, except on Hopp itself, where it is Eden
    var next = here === 'hopp' ? 'eden' : 'hopp';
    var base = "color:" + INK + ";text-decoration:none;line-height:58px;padding:0 16px;white-space:nowrap;" +
      "font-family:'Authentic Sans 90',sans-serif;font-size:18px;letter-spacing:.5px;";
    function mk(label, href) {
      var a = document.createElement('a');
      a.className = 'mnav-foot';
      a.href = href;
      a.textContent = label;
      a.style.cssText = base;
      return a;
    }
    bar.appendChild(mk('ALL PROJECTS', slug ? '/' : 'Home.dc.html'));
    bar.appendChild(mk('NEXT PROJECT', urls[next][slug ? 1 : 0]));
  }

  function retryFooter() {
    // project pages render their markup asynchronously, so the footer bar may not exist yet
    var tries = 0;
    var id = setInterval(function () {
      tries++;
      buildFooter();
      if (tries > 40 || document.querySelector('.mnav-foot')) clearInterval(id);
    }, 250);
  }


  function reveal() {
    if (!('IntersectionObserver' in window)) return;
    var vw = window.innerWidth;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.opacity = '1';
        en.target.style.transform = 'none';
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    function scan() {
      var nodes = document.querySelectorAll('img, video, iframe');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.dataset.reveal) continue;
        if (el.closest('[data-grid], [data-nav-page], #mnav-panel, #liya-gate, [data-about-mobile]')) continue;
        // add-blocks cards already rise with the page's own entrance
        if (el.matches('img[src*="hopp-add-"], img[src*="hopp-block-"]')) continue;
        var show = el.closest('[data-vcshow], [data-vcgal]');
        if (show) {
          // the visual-content showcase rises as one box; its slides only crossfade
          el.dataset.reveal = '1';
          if (show.dataset.reveal) continue;
          show.dataset.reveal = '1';
          show.style.opacity = '0';
          show.style.transform = 'translateY(26px)';
          show.style.transition = 'opacity 1.1s cubic-bezier(.22,.61,.36,1), transform 1.1s cubic-bezier(.22,.61,.36,1)';
          io.observe(show);
          continue;
        }
        var cs = getComputedStyle(el);
        if (cs.position === 'fixed') continue;
        var target = el;
        if (cs.position === 'absolute') {
          // full-bleed art inside a framed box: animate the box, not the art
          var box = el.parentElement;
          if (!box || box.dataset.reveal) continue;
          var bcs = getComputedStyle(box);
          if (bcs.position !== 'relative' && bcs.position !== 'sticky') continue;
          target = box;
        }
        var r = target.getBoundingClientRect();
        if (r.width < vw * 0.5 || r.height < 80) continue;
        el.dataset.reveal = '1';
        target.dataset.reveal = '1';
        target.style.opacity = '0';
        target.style.transform = 'translateY(26px)';
        target.style.transition = 'opacity 1.1s cubic-bezier(.22,.61,.36,1), transform 1.1s cubic-bezier(.22,.61,.36,1)';
        io.observe(target);
      }
    }

    // the About stack rises in sequence when the page opens
    var about = document.querySelector('[data-about-mobile]');
    if (about) {
      // stagger in visual order (the polaroid is pulled to the top via CSS
      // order). Animate the separate 'translate' property so each element's
      // own CSS transform, e.g. the polaroid tilt, is never touched.
      [].slice.call(about.children)
        .sort(function (x, y) { return (parseFloat(getComputedStyle(x).order) || 0) - (parseFloat(getComputedStyle(y).order) || 0); })
        .forEach(function (el, i) {
        if (el.dataset.reveal) return;
        el.dataset.reveal = '1';
        el.style.opacity = '0';
        el.style.translate = '0 22px';
        el.style.transition = 'opacity 1s cubic-bezier(.22,.61,.36,1) ' + (i * 140) + 'ms, translate 1s cubic-bezier(.22,.61,.36,1) ' + (i * 140) + 'ms';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { el.style.opacity = '1'; el.style.translate = '0 0'; });
        });
      });
    }

    function scanText() {
      var sel = [
        'div[style*="30vw"] > div',        // project title / discipline / description
        '.hopp-textcol > div',             // hopp case-study texts
        'h1'                               // welcome sentence
      ].join(', ');
      var nodes = document.querySelectorAll(sel);
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.dataset.reveal) continue;
        if (el.closest('[data-nav-page], #mnav-panel, #liya-gate')) continue;
        if (!el.textContent || !el.textContent.trim()) continue;
        var idx = 0, sib = el.previousElementSibling;
        while (sib) { idx++; sib = sib.previousElementSibling; }
        var delay = Math.min(idx, 4) * 110;
        el.dataset.reveal = '1';
        el.style.opacity = '0';
        el.style.transform = 'translateY(18px)';
        el.style.transition = 'opacity .95s cubic-bezier(.22,.61,.36,1) ' + delay + 'ms, transform .95s cubic-bezier(.22,.61,.36,1) ' + delay + 'ms';
        io.observe(el);
      }
    }
    scanText();
    scan();
    var n = 0;
    var id = setInterval(function () { scan(); scanText(); showcase(); swipeGallery(); if (++n > 24) clearInterval(id); }, 400);
    var gid = setInterval(function () {
      swipeGallery(); showcase();
      var g = document.querySelector('[data-vcgal]');
      if ((!g || g.dataset.auto) && (!document.querySelector('[data-vcshow]') || document.querySelector('[data-vcshow]').dataset.cycling)) {
        if (++gn > 60) clearInterval(gid);
      }
    }, 500), gn = 0;
  }

  // hopp card gallery: a transform-driven endless strip. The six cards sit
  // between two silent copies of themselves; the focused card is always
  // centred, the strip follows the finger, settles with an ease, and
  // advances on its own when left alone.
  function swipeGallery() {
    var box = document.querySelector('[data-vcgal]');
    if (!box || box.dataset.auto) return;
    var orig = [].slice.call(box.querySelectorAll(':scope > img:not([data-clone])'));
    if (orig.length < 2 || !box.clientWidth) return;
    box.dataset.auto = '1';
    var n = orig.length;
    function copy(img) {
      var c = img.cloneNode(true);
      c.alt = ''; c.setAttribute('aria-hidden', 'true'); c.dataset.clone = '1';
      c.removeAttribute('loading');
      return c;
    }
    orig.forEach(function (img) { img.removeAttribute('loading'); box.appendChild(copy(img)); });
    for (var k = n - 1; k >= 0; k--) box.insertBefore(copy(orig[k]), box.firstChild);
    var cards = [].slice.call(box.querySelectorAll(':scope > img'));

    var p = n;              // focused position, in cards (float while moving)
    var anim = null, touching = false, holdUntil = 0;
    var curX = 0;
    // exact sub-pixel geometry: both cards carry the same transform, so the
    // distance between them is the true step; subtract curX for the rest pose
    function geo() {
      var b = box.getBoundingClientRect(), r0 = cards[0].getBoundingClientRect(), r1 = cards[1].getBoundingClientRect();
      return { w: r0.width, step: r1.left - r0.left, base: r0.left - b.left - curX, bw: b.width };
    }
    function paint() {
      var g = geo();
      var x = g.bw / 2 - (g.base + p * g.step + g.w / 2);
      curX = x;
      var t = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      for (var i = 0; i < cards.length; i++) cards[i].style.transform = t;
    }
    function wrap() {
      if (p >= 2 * n) p -= n;
      else if (p < n) p += n;
    }
    function stop() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
    function ease(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
    function glide(to, dur) {
      stop();
      var from = p, t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        p = from + (to - from) * ease(k);
        paint();
        if (k < 1) anim = requestAnimationFrame(step);
        else { anim = null; p = to; wrap(); paint(); }
      }
      anim = requestAnimationFrame(step);
    }
    paint();
    window.addEventListener('resize', paint);

    var sx = 0, sy = 0, sp = 0, lastX = 0, lastT = 0, vel = 0, mode = null;
    box.addEventListener('touchstart', function (e) {
      var t = e.touches[0];
      stop(); wrap(); paint();
      touching = true; mode = null;
      sx = lastX = t.clientX; sy = t.clientY; sp = p; lastT = Date.now(); vel = 0;
    }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (!touching) return;
      var t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (!mode) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        mode = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (mode !== 'x') return;
      var g = geo(), now = Date.now();
      vel = (t.clientX - lastX) / Math.max(1, now - lastT);
      lastX = t.clientX; lastT = now;
      p = sp - dx / g.step;
      paint();
    }, { passive: true });
    function release() {
      if (!touching) return;
      touching = false;
      holdUntil = Date.now() + 3000;
      if (mode !== 'x') return;
      var base = Math.round(sp), target = Math.round(p);
      if (target === base && Math.abs(vel) > 0.3) target = base + (vel < 0 ? 1 : -1);
      target = Math.max(base - 1, Math.min(base + 1, target));
      glide(target, 520);
    }
    box.addEventListener('touchend', release, { passive: true });
    box.addEventListener('touchcancel', release, { passive: true });

    setInterval(function () {
      if (!window.matchMedia(MQ).matches) return;
      if (touching || anim || Date.now() < holdUntil || document.hidden) return;
      var br = box.getBoundingClientRect();
      if (br.bottom < 0 || br.top > window.innerHeight) return;
      wrap();
      glide(Math.round(p) + 1, 1100);
    }, 2600);
  }

  // hopp visual content: one fixed frame, each composition held ~2s, quick crossfade
  // the showcase frame is exactly the space between the pinned header and the
  // pinned footer, so at the bottom of the page its background fills the screen
  function sizeShowcase() {
    var box = document.querySelector('[data-vcshow]');
    if (!box) return;
    if (!window.matchMedia(MQ).matches) { box.style.removeProperty('--vc-h'); box.style.removeProperty('aspect-ratio'); return; }
    var head = document.querySelector('div[style*="position: sticky"][style*="top: 0px"]');
    var foot = document.querySelector('[data-nav-page]');
    var top = head ? head.getBoundingClientRect().height : 0;
    var bot = foot ? foot.getBoundingClientRect().height : 0;
    var h = Math.round(window.innerHeight - top - bot);
    // height comes from the screen, width stays full-bleed (no aspect-ratio pull)
    if (h > 200) { box.style.setProperty('--vc-h', h + 'px'); box.style.setProperty('aspect-ratio', 'auto', 'important'); }
  }
  window.addEventListener('resize', sizeShowcase);
  function showcase() {
    sizeShowcase();
    var box = document.querySelector('[data-vcshow]');
    if (!box || box.dataset.cycling) return;
    var slides = box.querySelectorAll(':scope > img');
    if (slides.length < 2) return;
    box.dataset.cycling = '1';
    var i = 0;
    slides[0].setAttribute('data-on', '');
    setInterval(function () {
      if (!window.matchMedia(MQ).matches) return;
      slides[i].removeAttribute('data-on');
      i = (i + 1) % slides.length;
      slides[i].setAttribute('data-on', '');
    }, 2000);
  }

  function build() {
    if (!window.matchMedia(MQ).matches) return;
    if (document.getElementById('mnav-btn')) return;
    document.body.classList.add('has-mobile-nav');

    var btn = document.createElement('button');
    btn.id = 'mnav-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Menu');
    btn.style.cssText = 'position:fixed;top:6px;right:8px;z-index:9000;width:44px;height:44px;' +
      'display:flex;flex-direction:column;justify-content:center;align-items:center;gap:5px;' +
      'border:none;background:transparent;padding:0';
    for (var i = 0; i < 3; i++) {
      var bar = document.createElement('span');
      bar.style.cssText = 'display:block;width:20px;height:2px;background:' + INK;
      btn.appendChild(bar);
    }

    var panel = document.createElement('nav');
    panel.id = 'mnav-panel';
    // a fixed frame under the header clips a sheet that slides down out of it
    // (transform only, so it stays on the compositor and moves smoothly)
    // the frame is only as tall as the menu, so it ends at the rule under About
    panel.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9001;overflow:hidden;' +
      'visibility:hidden;pointer-events:none;color:' + INK + ';' +
      "font-family:'Authentic Sans 90',sans-serif;text-transform:uppercase;letter-spacing:.5px";
    var sheet = document.createElement('div');
    sheet.style.cssText = 'background:' + CREAM + ';display:flex;flex-direction:column;' +
      'justify-content:flex-start;gap:0;padding:0;transform:translate3d(0,-100%,0);will-change:transform;' +
      'transition:transform .34s cubic-bezier(.3,0,.2,1)';
    panel.appendChild(sheet);
    sheet.addEventListener('transitionend', function (e) {
      if (e.target !== sheet || e.propertyName !== 'transform' || !panel._closing) return;
      panel._closing = false;
      clearTimeout(panel._hide);
      panel.style.visibility = 'hidden';
    });

    var all = links();
    all.forEach(function (l, i) {
      var a = document.createElement('a');
      a.href = l[1];
      a.textContent = l[0];
      a.style.cssText = 'color:' + INK + ';text-decoration:none;font-weight:400;' +
        'font-size:clamp(19px,min(6.6vw,3.0vh),26px);line-height:1.15;white-space:nowrap;padding:15px 24px;' +
        'border-bottom:2px solid ' + INK;
      sheet.appendChild(a);
    });

    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close menu');
    // the X takes the hamburger's exact spot inside the header
    close.style.cssText = 'position:fixed;top:6px;right:8px;z-index:9002;width:44px;height:44px;border:none;' +
      'background:transparent;padding:0;display:none;align-items:center;justify-content:center';
    // two hairline strokes, same 2px weight as the menu button
    [45, -45].forEach(function (deg) {
      var s = document.createElement('span');
      s.style.cssText = 'position:absolute;width:20px;height:2px;background:' + INK +
        ';transform:rotate(' + deg + 'deg)';
      close.appendChild(s);
    });

    // the menu hangs from the header's bottom rule, so the header stays in view
    function headerBottom() {
      var h = document.querySelector('div[data-screen-label] > div:first-child');
      if (!h) return 0;
      var b = h.getBoundingClientRect().bottom;
      var n = h.nextElementSibling;
      if (n && n.offsetHeight > 0 && n.offsetHeight <= 3) b = n.getBoundingClientRect().bottom;
      return Math.max(0, Math.round(b));
    }
    function open() {
      panel.style.top = headerBottom() + 'px';
      close.style.display = 'flex';
      clearTimeout(panel._hide);
      panel._closing = false;
      panel.style.visibility = 'visible'; panel.style.pointerEvents = 'auto';
      sheet.getBoundingClientRect();
      sheet.style.transform = 'translate3d(0,0,0)';
      btn.style.display = 'none'; document.body.style.overflow = 'hidden';
    }
    function shut() {
      sheet.style.transform = 'translate3d(0,-100%,0)';
      panel.style.pointerEvents = 'none';
      clearTimeout(panel._hide);
      panel._closing = true;
      // fallback only - the real hide happens on the sheet's transitionend
      panel._hide = setTimeout(function () { if (panel._closing) { panel._closing = false; panel.style.visibility = 'hidden'; } }, 1200);
      close.style.display = 'none';
      btn.style.display = 'flex'; document.body.style.overflow = '';
    }
    btn.addEventListener('click', open);
    // the page shows below the shorter menu - a tap there just closes it
    document.addEventListener('click', function (e) {
      if (panel.style.pointerEvents !== 'auto') return;
      if (panel.contains(e.target) || close.contains(e.target) || btn.contains(e.target)) return;
      e.preventDefault(); e.stopPropagation();
      shut();
    }, true);
    close.addEventListener('click', shut);

    buildFooter();
    retryFooter();
    reveal();

    document.body.appendChild(btn);
    document.body.appendChild(panel);
    document.body.appendChild(close);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
  window.addEventListener('resize', function () {
    if (!window.matchMedia(MQ).matches) {
      var b = document.getElementById('mnav-btn'), p = document.getElementById('mnav-panel');
      if (b) b.remove();
      if (p) p.remove();
      var c = document.querySelector('button[aria-label="Close menu"]'); if (c) c.remove();
      document.body.classList.remove('has-mobile-nav');
      document.body.style.overflow = '';
    } else {
      build();
    }
  });
})();

/* Crisp project icons: the strip icons are redrawn at the exact device-pixel size
   they show at, with every straight line on a whole pixel, so the 2px lines never blur across two pixels. */
(function () {
  var C = '#0D2565';
  function px(v, o) { return Math.round(v) + o; }
  function rect(m, x, y, w, h, rx, sw) {
    var o = (sw % 2) / 2, x0 = px(m.x(x), o), y0 = px(m.y(y), o), x1 = px(m.x(x + w), o), y1 = px(m.y(y + h), o);
    // keep the whole stroke inside the icon box, so no edge gets cut off
    var hs = sw / 2;
    x0 = Math.max(x0, hs); y0 = Math.max(y0, hs); x1 = Math.min(x1, m.W - hs); y1 = Math.min(y1, m.H - hs);
    return '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '"' +
      (rx ? ' rx="' + (rx * m.k).toFixed(2) + '"' : '') + ' stroke-width="' + sw + '"/>';
  }
  var ICONS = {
    fetch: { vb: [-8, -8, 299, 222], draw: function (m, s) {
      return rect(m, 0, 0, 283, 206, 0, s) + rect(m, 24, 128, 235, 42, 0, s); } },
    // traced from Liya's Group 189 drawing (725x1509): corner radius 0.185w, notch 0.30w x 0.043h
    hopp: { vb: [0, 0, 24, 47.2], draw: function (m, s, d) {
      var t = Math.max(1, Math.round(1 * d)); // 1px line, frame and window alike
      // the outer frame is a touch heavier, grown outward so the inside keeps its size
      var t2 = Math.max(2, Math.round(1.5 * d)), e = (t2 - t) / 2 / m.k;
      return rect(m, 1 - e, 1 - e, 22 + 2 * e, 46.2 + 2 * e, 4.07 + e, t2) + rect(m, 8.67, 4.3, 6.66, 1.98, 0.99, t); } },
    hibi: { vb: [-1, -1, 227, 226], draw: function (m, s) {
      // the fan sits at 80% around the square's centre, so it keeps air from the edges
      var f = 0.8;
      var t = 'transform="translate(' + m.x(0).toFixed(3) + ' ' + m.y(0).toFixed(3) + ') scale(' + m.k.toFixed(5) + ') translate(112.25 112) scale(' + f + ') translate(-112.25 -112)" stroke-width="' + (s / (m.k * f)).toFixed(4) + '" stroke-miterlimit="10"';
      return rect(m, 4, 4, 216.5, 215.62, 46.48, s) +
        '<path ' + t + ' d="M110.95 109.099c20.11 0 37.02 14.76 40.44 33.95h42.66c0-45.5-37.44-82.94-82.94-82.94s-82.6 37.06-82.93 82.33l42.39.31c3.54-19.06 20.39-33.65 40.38-33.65Z"/>' +
        '<path ' + t + ' d="M70.57 142.76a40 40 0 0 0-.69 7.12l41.08.3h41.08c0-2.43-.23-4.81-.64-7.13"/>'; } }
  };
  function imgs() { return document.querySelectorAll('.fx-head > img'); }
  function size() {
    var d = window.devicePixelRatio || 1;
    imgs().forEach(function (img) {
      if (!img.dataset.crispSrc) {
        img.dataset.crispSrc = img.getAttribute('src') || '';
        img.dataset.crispW = img.style.width; img.dataset.crispH = img.style.height;
      }
      var key = (img.dataset.crispSrc.match(/(fetch|hopp|hibi)-icon-2px/) || [])[1];
      img.style.width = img.dataset.crispW; img.style.height = img.dataset.crispH;
      // layout size (not getBoundingClientRect), so a zoomed preview never shrinks the icon
      var cw = img.offsetWidth, ch = img.offsetHeight;
      if (!cw || !ch) return;
      var W = Math.round(cw * d), H = Math.round(ch * d);
      img.style.width = (W / d) + 'px'; img.style.height = (H / d) + 'px';
      if (!key) return;
      var ic = ICONS[key], vb = ic.vb, k = Math.min(W / vb[2], H / vb[3]);
      var m = { W: W, H: H, k: k, x: function (v) { return (v - vb[0]) * k; }, y: function (v) { return (v - vb[1]) * k; } };
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H +
        '"><g fill="none" stroke="' + C + '" shape-rendering="geometricPrecision">' + ic.draw(m, Math.max(1, Math.round(2 * d)), d) + '</g></svg>';
      var src = 'data:image/svg+xml,' + encodeURIComponent(svg);
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
  }
  window.addEventListener('resize', function () { requestAnimationFrame(size); });
  window.addEventListener('load', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  [50, 200, 500, 1000, 2000, 3500].forEach(function (t) { setTimeout(size, t); });
})();

/* Phone project layout (all project pages): the project name, subtitle and tags
   open the page, the description follows the first image, and previous / next
   arrows close it. Fetch carries this markup in its own page; the other project
   pages get it built here from their desktop info strip. */
(function () {
  if (!window.matchMedia('(max-width: 700px)').matches) return;
  var ORDER = ['fetch', 'hopp', 'happened', 'hibi', 'eden'];
  var URLS = {
    fetch: ['Project-Fetch.dc.html', '/fetch/'], hopp: ['Project-Hopp.dc.html', '/hopp/'],
    happened: ['Project-Happened.dc.html', '/heres-how-it-happened/'],
    hibi: ['Project-Hibi.dc.html', '/hibi/'], eden: ['Project-Eden.dc.html', '/eden-cinema/']
  };
  var NAMES = { fetch: 'Fetch', hopp: 'Hopp by Wix', happened: "Here's How It Happened", hibi: 'Hibi', eden: 'Eden Cinema' };
  var ARROW = '<svg viewBox="0 0 38 34" style="width:24px;height:auto;display:block%T"><path d="M0 16.5505H35M19.6289 1.38379L35 16.5505L19.6289 31.7171" fill="none" stroke="#0D2565" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
  function visual(el) {
    if (!el || el.nodeType !== 1) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    var r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40 || r.left < -1000) return false;
    return !!el.querySelector('img, video, dc-import, iframe') || /^(IMG|VIDEO)$/.test(el.tagName);
  }
  function build() {
    var strip = document.querySelector('.fx-strip');
    var foot = document.querySelector('div[data-nav-page]');
    if (!strip || !foot) return false;
    document.body.classList.add('fm-on');
    if (document.querySelector('[data-fm-title]')) return true; // fetch: already in the page
    var here = foot.getAttribute('data-nav-page');
    var slug = !/\.dc\.html$/i.test(location.pathname);
    var head = strip.querySelector('.fx-head');
    var lines = head ? head.querySelectorAll(':scope > div > div') : [];
    var tags = strip.querySelector('.fx-tags');
    var desc = strip.querySelector('.fx-desc');
    // name, subtitle, tags
    var t = document.createElement('div');
    t.setAttribute('data-fm-title', '');
    t.innerHTML = '<div style="font-family:\'Authentic Sans 130\',sans-serif;text-transform:uppercase"></div>' +
      '<div style="font-family:\'Authentic Sans 90\',sans-serif"></div><div data-fm-tags></div>';
    t.children[0].textContent = lines[0] ? lines[0].textContent.trim() : '';
    t.children[1].textContent = lines[1] ? lines[1].textContent.trim() : '';
    t.children[2].textContent = tags ? tags.textContent.trim() : '';
    strip.parentNode.insertBefore(t, strip);
    // description right after the first image of the page
    if (desc) {
      var d = document.createElement('div');
      d.setAttribute('data-fm-desc', '');
      var p = document.createElement('p'); p.style.margin = '0';
      p.textContent = desc.textContent.replace(/\s+/g, ' ').trim();
      d.appendChild(p);
      var main = strip.nextElementSibling, first = null;
      var kidsOf = function (box, out) {
        out = out || [];
        for (var i = 0; box && i < box.children.length; i++) {
          var k = box.children[i];
          if (k.matches('[data-fm-title], [data-fm-desc], [data-fm-nav]')) continue;
          if (getComputedStyle(k).display === 'contents') kidsOf(k, out); else out.push(k);
        }
        return out;
      };
      var box = main;
      for (var depth = 0; depth < 6; depth++) {
        var vis = kidsOf(box).filter(visual);
        if (!vis.length) break;
        vis.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
        first = vis[0];
        // a column that holds several visuals: look inside it for the first one
        var inner = kidsOf(first).filter(visual);
        // a plain wrapper around one column (e.g. the Eden posters): look through it
        if (inner.length === 1) {
          var deeper = kidsOf(inner[0]).filter(visual);
          if (deeper.length >= 2 && deeper[1].getBoundingClientRect().top >= deeper[0].getBoundingClientRect().bottom - 2) { box = first; continue; }
        }
        if (inner.length < 2) break;
        var r0 = inner[0].getBoundingClientRect(), r1 = inner[1].getBoundingClientRect();
        if (r1.top < r0.bottom - 2) break; // side by side: it is one row, keep it whole
        box = first;
      }
      if (first) {
        d.style.setProperty('order', getComputedStyle(first).order, 'important');
        // hopp: the screens stack on a phone, so the text opens the page above them
        var hoppTop = first.matches('div:has(> div[data-hopp-grid]), div:has(div[data-hopp-grid])') || first.matches('div[data-hopp-grid]');
        if (hoppTop) { d.setAttribute('data-fm-desc-top', ''); first.parentNode.insertBefore(d, first); }
        else first.parentNode.insertBefore(d, first.nextSibling);
        // the text keeps some air from the picture above it
        var GAP = 28;
        var snug = function () {
          // bottom of the lowest picture actually seen inside the first block
          var ref = first.getBoundingClientRect().height ? first : (d.previousElementSibling || first);
          var low = 0, media = ref.querySelectorAll('img, video, iframe, dc-import');
          if (/^(IMG|VIDEO)$/.test(ref.tagName)) media = [ref];
          for (var j = 0; j < media.length; j++) {
            var r = media[j].getBoundingClientRect();
            if (r.height < 40 || r.width < 40) continue;
            var b = r.bottom, a = media[j].parentElement;
            while (a && a !== ref.parentElement) {
              if (getComputedStyle(a).overflowY !== 'visible') b = Math.min(b, a.getBoundingClientRect().bottom);
              a = a.parentElement;
            }
            low = Math.max(low, b);
          }
          if (!low) low = ref.getBoundingClientRect().bottom;
          var gap = d.getBoundingClientRect().top - low;
          var mt = parseFloat(getComputedStyle(d).marginTop) || 0;
          if (Math.abs(gap - GAP) > 1) d.style.setProperty('margin-top', (mt + GAP - gap) + 'px', 'important');
        };
        if (!hoppTop) { snug(); setTimeout(snug, 600); setTimeout(snug, 2000); }
      } else if (main) main.insertBefore(d, main.firstChild);
    }
    // previous / next at the end
    var i = ORDER.indexOf(here);
    if (i >= 0) {
      var prev = ORDER[(i + ORDER.length - 1) % ORDER.length], next = ORDER[(i + 1) % ORDER.length];
      var n = document.createElement('div');
      n.setAttribute('data-fm-nav', '');
      n.innerHTML = '<span style="display:flex;flex:1;justify-content:space-between">' +
        '<a href="' + URLS[prev][slug ? 1 : 0] + '" aria-label="Previous project: ' + NAMES[prev] + '">' + ARROW.replace('%T', ';transform:scaleX(-1)') + '</a>' +
        '<a href="' + URLS[next][slug ? 1 : 0] + '" aria-label="Next project: ' + NAMES[next] + '">' + ARROW.replace('%T', '') + '</a></span>';
      if (main.contains(foot)) main.parentNode.insertBefore(n, main.nextSibling);
      else foot.parentNode.insertBefore(n, foot);
    }
    return true;
  }
  var tries = 0;
  var id = setInterval(function () { tries++; if (build() || tries > 40) clearInterval(id); }, 250);
})();


/* hopp on a phone: the four template screens run as a sideways loop (like the
   hibi screens) instead of a small 2x2 grid. The screens stay where React put
   them; the row just drifts left and the screen that leaves on the left is
   moved to the back of the line with the flex `order`. */
(function () {
  // the phone carousel is retired: on a phone the screens now stack and
  // scroll one after another (mobile.css), so the loop never switches on
  var mq = { matches: false };
  var SPEED = 16, GAP = 24; // px per second, like the hibi rows
  var tries = 0;
  var id = setInterval(function () {
    tries++;
    var grid = document.querySelector('[data-hopp-grid]');
    var screens = grid ? grid.querySelectorAll('[data-hopp-screen]') : [];
    if (screens.length >= 4) {
      clearInterval(id);
      var x = 0, last = performance.now(), seq = [].slice.call(screens), on = false;
      var orig = seq.slice();
      var n = seq.length;
      var tick = function (now) {
        var dt = Math.min(100, now - last); last = now;
        // only on a phone-width window: a computer window (or one widened
        // after loading) keeps the screens still, in their original order
        if (!mq.matches) {
          if (on) {
            on = false; x = 0; seq = orig.slice();
            document.body.classList.remove('hopp-loop');
            grid.style.transform = '';
            seq.forEach(function (s) { s.style.order = ''; });
          }
          requestAnimationFrame(tick);
          return;
        }
        if (!on) {
          on = true;
          document.body.classList.add('hopp-loop');
          seq.forEach(function (s, i) { s.style.order = i; });
        }
        x -= SPEED * dt / 1000;
        var first = seq[0], w = first.getBoundingClientRect().width + GAP;
        if (w > GAP && -x >= w) { x += w; seq.push(seq.shift()); seq.forEach(function (s, i) { s.style.order = i; }); }
        grid.style.transform = 'translate3d(' + x + 'px,0,0)';
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    if (tries > 60) clearInterval(id);
  }, 250);
})();


/* every looping video on the site plays by itself on phones too. iOS only
   autoplays a video that is muted and inline, and React does not always write
   those as attributes, so set them here, start each video when it comes into
   view, and try again on the first touch if the phone was holding back. */
(function () {
  var prep = function (v) {
    if (v.__lk) return; v.__lk = 1;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = v.loop || v.hasAttribute('loop');
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    if (v.preload === 'none') v.preload = 'auto';
  };
  var play = function (v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && e.target.paused && e.target.autoplay) play(e.target); });
  }, { rootMargin: '200px 0px' }) : null;
  var scan = function () {
    var vs = document.querySelectorAll('video');
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      if (!v.__lk) { prep(v); if (io) io.observe(v); else play(v); }
    }
  };
  scan();
  var n = 0, id = setInterval(function () { scan(); if (++n > 40) clearInterval(id); }, 250);
  var wake = function () {
    var vs = document.querySelectorAll('video');
    for (var i = 0; i < vs.length; i++) if (vs[i].paused && vs[i].autoplay) play(vs[i]);
  };
  document.addEventListener('touchstart', wake, { passive: true, once: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
})();

/* home hero on a computer: each hover word gets a fixed, invisible hit box the
   size of the word in its normal font. When "typography" swaps the font the
   word shrinks or moves, and without this the mouse would slip off it and the
   page would flicker between states. The boxes pass enter / leave / click on
   to the word, so the page's own hover logic stays as it is. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var tries = 0;
  var id = setInterval(function () {
    tries++;
    var words = document.querySelectorAll('[data-hover-trigger]');
    var h1 = words.length && words[0].closest('h1');
    if (!h1) { if (tries > 40) clearInterval(id); return; }
    clearInterval(id);
    var host = h1.parentElement;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var layer = document.createElement('div');
    layer.setAttribute('data-hover-hits', '');
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:5';
    host.appendChild(layer);
    var hits = [];
    [].forEach.call(words, function (w) {
      w.style.pointerEvents = 'none';
      var hb = document.createElement('div');
      hb.style.cssText = 'position:absolute;pointer-events:auto;background:transparent';
      hb.addEventListener('mouseenter', function () {
        // React reads enter/leave from "mouseout" (where the mouse came from → where it went)
        host.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: w }));
      });
      hb.addEventListener('mouseleave', function () {
        w.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: host }));
      });
      hb.addEventListener('click', function () { w.click(); });
      layer.appendChild(hb);
      hits.push([w, hb]);
    });
    var measure = function () {
      // only measure while the words are in their normal font
      if (getComputedStyle(h1).fontFamily.indexOf('Sloop') !== -1) return;
      var hr = host.getBoundingClientRect();
      hits.forEach(function (p) {
        var r = p[0].getBoundingClientRect();
        p[1].style.left = (r.left - hr.left) + 'px';
        p[1].style.top = (r.top - hr.top - 8) + 'px';
        p[1].style.width = r.width + 'px';
        p[1].style.height = (r.height + 16) + 'px';
      });
    };
    measure();
    window.addEventListener('resize', measure);
    setTimeout(measure, 800); setTimeout(measure, 2500);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }, 250);
})();


/* hopp on a phone: there is no hover, so each template screen plays its page by
   itself like a video - while it is on screen it scrolls slowly down, rests at
   the bottom, glides back to the top and starts again. Off screen it pauses. */
(function () {
  if (!window.matchMedia || !window.IntersectionObserver) return;
  var mq = window.matchMedia('(max-width: 700px)');
  var SPEED = 0.05, REST = 1400; // px per ms, ms at each end
  var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function play(card) {
    var st = card._auto || (card._auto = { on: false, raf: 0, wait: 0 });
    if (st.on) return;
    st.on = true;
    var last = null;
    var tick = function (t) {
      if (!st.on) return;
      var sc = card.querySelector('[class$="-scroll"]');
      if (!sc || !mq.matches) { st.raf = requestAnimationFrame(tick); last = null; return; }
      var max = sc.scrollHeight - sc.clientHeight;
      if (st.y == null) st.y = sc.scrollTop;
      if (last !== null) st.y += (t - last) * SPEED;
      last = t;
      if (st.y >= max - 1) {
        sc.scrollTop = max;
        st.wait = setTimeout(function () {
          if (!st.on) return;
          sc.scrollTo({ top: 0, behavior: 'smooth' });
          st.wait = setTimeout(function () { st.y = 0; last = null; if (st.on) st.raf = requestAnimationFrame(tick); }, REST);
        }, REST);
        return;
      }
      sc.scrollTop = st.y;
      st.raf = requestAnimationFrame(tick);
    };
    st.wait = setTimeout(function () { st.raf = requestAnimationFrame(tick); }, 500);
  }
  function pause(card) {
    var st = card._auto; if (!st) return;
    st.on = false; cancelAnimationFrame(st.raf); clearTimeout(st.wait);
    var sc = card.querySelector('[class$="-scroll"]');
    if (sc) st.y = sc.scrollTop;
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio >= 0.35 && mq.matches) play(e.target); else pause(e.target);
    });
  }, { threshold: [0, 0.35, 0.7] });
  function bind() {
    var cards = document.querySelectorAll('div[data-hopp-screen]');
    for (var i = 0; i < cards.length; i++) {
      if (seen ? seen.has(cards[i]) : cards[i]._autoBound) continue;
      if (seen) seen.add(cards[i]); else cards[i]._autoBound = true;
      io.observe(cards[i]);
    }
    return cards.length >= 4;
  }
  var n = 0, id = setInterval(function () { n++; if (bind() || n > 60) clearInterval(id); }, 300);
  if (mq.addEventListener) mq.addEventListener('change', function () {
    var cards = document.querySelectorAll('div[data-hopp-screen]');
    for (var i = 0; i < cards.length; i++) { pause(cards[i]); io.unobserve(cards[i]); io.observe(cards[i]); }
  });
})();


/* eden merch: the three tees switch every second. All three pictures are
   already stacked and loaded, so a switch only changes which one is visible -
   no reloading, no flash, no jump. */
(function () {
  var STEP = 1000;
  function start(box) {
    if (box._teesOn) return; box._teesOn = true;
    var imgs = box.querySelectorAll('img');
    if (imgs.length < 2) return;
    var i = 0;
    setInterval(function () {
      if (!box.isConnected) return;
      i = (i + 1) % imgs.length;
      for (var k = 0; k < imgs.length; k++) imgs[k].style.opacity = k === i ? '1' : '0';
    }, STEP);
  }
  function scan() {
    var list = document.querySelectorAll('div[data-eden-tees-cycle]');
    for (var k = 0; k < list.length; k++) start(list[k]);
  }
  scan();
  if (window.MutationObserver) new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
