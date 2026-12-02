(function () {
  'use strict';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function initHeader() {
    var header = $('[data-header]');
    if (!header) return;
    var lastY = window.pageYOffset || 0;
    var ticking = false;
    function update() {
      var y = window.pageYOffset || 0;
      header.classList.toggle('is-stuck', y > 8);
      var navOpen = $('[data-mnav]') && !$('[data-mnav]').hidden;
      var focusInside = header.contains(document.activeElement);
      if (!navOpen && !focusInside && y > 560 && y > lastY + 6) {
        header.classList.add('is-hidden');
      } else if (y < lastY - 6 || y < 240) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
  function initProgress() {
    var bar = $('#scroll-progress');
    if (!bar) return;
    var ticking = false;
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? (window.pageYOffset / h) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }
  function initParallax() {
    var layers = $$('[data-parallax]');
    if (!layers.length || reduce) return;
    var ticking = false;
    function update() {
      var y = window.pageYOffset;
      layers.forEach(function (el) {
        var depth = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        el.style.transform = 'translate3d(0,' + (y * depth).toFixed(2) + 'px,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
  function initMobileNav() {
    var wrap = $('[data-mnav]');
    if (!wrap) return;
    var openBtn = $('[data-nav-open]');
    var focusables = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      wrap.hidden = false;
      window.requestAnimationFrame(function () { wrap.classList.add('is-open'); });
      document.body.classList.add('nav-locked');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      var first = $('.mnav-link', wrap) || $('[data-nav-close]', wrap);
      if (first) first.focus();
    }
    function close(returnFocus) {
      wrap.classList.remove('is-open');
      document.body.classList.remove('nav-locked');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      window.setTimeout(function () { wrap.hidden = true; }, reduce ? 0 : 420);
      if (returnFocus !== false && lastFocus) lastFocus.focus();
    }
    $$('[data-nav-open]').forEach(function (b) {
      b.addEventListener('click', open);
    });
    $$('[data-nav-close]').forEach(function (b) {
      b.addEventListener('click', function () { close(true); });
    });
    $$('.mnav-link', wrap).forEach(function (a) {
      a.addEventListener('click', function () { close(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (wrap.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var items = $$(focusables, wrap).filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () {
      if (!wrap.hidden && window.innerWidth > 900) close(false);
    }, { passive: true });
    wrap.hidden = true;
  }
  function initReveals() {
    var targets = $$('[data-reveal],[data-float],.step,.rating-bars .rbar, .stat');
    if (!targets.length) return;
    if (!('IntersectionObserver' in window) || reduce) {
      targets.forEach(function (el) { el.classList.add('is-in'); });
      $$('.rbar-fill').forEach(function (el) { el.classList.add('is-in'); });
      root.classList.add('reveal-fallback');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
        if (delay > 0) {
          window.setTimeout(function () { el.classList.add('is-in'); }, reduce ? 0 : delay);
        } else {
          el.classList.add('is-in');
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
    var bars = $$('.rating-block, .rating-panel');
    if (bars.length) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          $$('.rbar-fill', entry.target).forEach(function (el, i) {
            window.setTimeout(function () { el.classList.add('is-in'); }, 90 * i);
          });
          io2.unobserve(entry.target);
        });
      }, { threshold: 0.25 });
      bars.forEach(function (el) { io2.observe(el); });
    }
  }
  function initCounters() {
    var nodes = $$('[data-count]');
    if (!nodes.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      if (reduce) { el.textContent = target.toFixed(decimals); return; }
      var dur = 1500, start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        el.textContent = decimals
          ? val.toFixed(decimals)
          : String(Math.round(val));
        if (p < 1) window.requestAnimationFrame(step);
        else el.textContent = decimals ? target.toFixed(decimals) : String(Math.round(target));
      }
      window.requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (el) {
        var d = parseInt(el.getAttribute('data-decimals') || '0', 10);
        el.textContent = parseFloat(el.getAttribute('data-count')).toFixed(d);
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    nodes.forEach(function (el) { io.observe(el); });
  }
  function initAccordions() {
    $$('[data-acc-group]').forEach(function (group) {
      var items = $$('details.acc', group);
      items.forEach(function (d) {
        var panel = $('.acc-panel', d);
        if (!panel) return;
        var animating = false;
        d.addEventListener('toggle', function () {
          if (animating || reduce) return;
          animating = true;
          if (d.open) {
            items.forEach(function (other) {
              if (other !== d && other.open) {
                var op = $('.acc-panel', other);
                if (op) { op.style.height = op.scrollHeight + 'px'; }
                other.open = false;
              }
            });
            panel.style.height = '0px';
            window.requestAnimationFrame(function () {
              panel.style.transition = 'height 340ms cubic-bezier(.22,.61,.36,1)';
              panel.style.height = panel.scrollHeight + 'px';
            });
          } else {
            panel.style.transition = 'height 260ms cubic-bezier(.22,.61,.36,1)';
            panel.style.height = panel.scrollHeight + 'px';
            window.requestAnimationFrame(function () { panel.style.height = '0px'; });
          }
          window.setTimeout(function () {
            panel.style.transition = '';
            panel.style.height = '';
            animating = false;
          }, 380);
        });
      });
      group.addEventListener('click', function (e) {
        var sum = e.target.closest ? e.target.closest('.acc-sum') : null;
        if (!sum) return;
        var d = sum.parentElement;
        if (d.open && !reduce) {
          var panel = $('.acc-panel', d);
          if (panel && !panel.style.height) panel.style.height = panel.scrollHeight + 'px';
        }
      });
    });
  }
  function initFilters() {
    var grid = $('[data-proj-grid]');
    if (!grid) return;
    var buttons = $$('[data-filter]');
    var status = $('[data-filter-status]');
    var empty = $('[data-empty]');
    var cards = $$('.proj-card', grid);
    function apply(cat) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = cat === 'All' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-out', !match);
        if (match) {
          shown++;
          card.classList.add('is-in');
        }
      });
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-filter') === cat;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (status) {
        status.textContent = cat === 'All'
          ? 'Showing all ' + shown + ' projects'
          : 'Showing ' + shown + ' ' + cat.toLowerCase() + ' project' + (shown === 1 ? '' : 's');
      }
      if (empty) empty.hidden = shown !== 0;
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.getAttribute('data-filter'));
      });
    });
    if (window.location.hash) {
      var id = window.location.hash.slice(1);
      var target = document.getElementById(id);
      if (target) {
        var cat = target.getAttribute('data-cat');
        if (cat) apply(cat);
      }
    }
    apply('All');
  }
  function initBeforeAfter() {
    var wrap = $('[data-ba]');
    if (!wrap) return;
    var range = $('[data-ba-range]', wrap);
    var afterWrap = $('[data-ba-after]', wrap);
    var line = $('.ba-line', wrap);
    if (!range || !afterWrap || !line) return;
    function set(pct) {
      var v = Math.min(100, Math.max(0, pct));
      afterWrap.style.width = v + '%';
      line.style.left = v + '%';
      range.setAttribute('aria-valuetext', Math.round(v) + ' percent before, ' +
        Math.round(100 - v) + ' percent after');
    }
    range.addEventListener('input', function () { set(parseFloat(range.value)); });
    set(parseFloat(range.value));
  }
  function initForm() {
    var form = $('[data-form]');
    if (!form) return;
    var summary = $('[data-err-summary]');
    var list = $('[data-err-list]');
    var submitBtn = $('[data-submit]', form);
    var label = submitBtn ? $('[data-submit-label]', submitBtn) : null;
    var attempted = false;
    var RULES = [
      { id: 'name', label: 'Your name', test: function (v) { return v.trim().length >= 2; },
        msg: 'Enter your name so we know who to ask for.' },
      { id: 'phone', label: 'Phone or WhatsApp',
        test: function (v) { return /^[+()\-\s0-9]{8,18}$/.test(v.trim()) && (v.replace(/\D/g, '').length >= 8); },
        msg: 'Enter a phone number we can reach you on, including the country code if outside India.' },
      { id: 'email', label: 'Email',
        test: function (v) { return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v.trim()); },
        msg: 'Enter an email address in the form name@example.com.' },
      { id: 'project-type', label: 'Type of work', test: function (v) { return v !== ''; },
        msg: 'Choose the kind of work you are planning.' },
      { id: 'message', label: 'Tell us about the project',
        test: function (v) { return v.trim().length >= 15; },
        msg: 'Add a sentence or two about the project — even rough notes are fine.' },
      { id: 'consent', label: 'Permission to contact you',
        test: function (v, el) { return el.checked; },
        msg: 'Please tick the box so we are allowed to call you back.' }
    ];
    function fieldWrap(el) { return el.closest('.field') || el.closest('.check-row'); }
    function showError(rule, el) {
      var err = $('[data-err-for="' + rule.id + '"]');
      var wrap = fieldWrap(el);
      if (wrap) wrap.classList.add('has-error');
      el.setAttribute('aria-invalid', 'true');
      if (err) {
        err.textContent = rule.msg;
        err.hidden = false;
      }
    }
    function clearError(rule, el) {
      var err = $('[data-err-for="' + rule.id + '"]');
      var wrap = fieldWrap(el);
      if (wrap) wrap.classList.remove('has-error');
      el.removeAttribute('aria-invalid');
      if (err) { err.hidden = true; err.textContent = ''; }
    }
    function validate(silent) {
      var problems = [];
      RULES.forEach(function (rule) {
        var el = document.getElementById(rule.id);
        if (!el) return;
        var ok = rule.test(el.value || '', el);
        if (ok) { clearError(rule, el); return; }
        if (!silent) showError(rule, el);
        problems.push({ rule: rule, el: el });
      });
      return problems;
    }
    function renderSummary(problems) {
      if (!summary || !list) return;
      if (!problems.length) {
        summary.hidden = true;
        list.innerHTML = '';
        return;
      }
      list.innerHTML = problems.map(function (p) {
        return '<li><a href="#' + p.rule.id + '">' + p.rule.label + ' — ' + p.rule.msg + '</a></li>';
      }).join('');
      summary.hidden = false;
      summary.focus();
      window.requestAnimationFrame(function () { summary.scrollIntoView({ block: 'center' }); });
    }
    form.addEventListener('blur', function (e) {
      if (!attempted) return;
      var id = e.target.id;
      var rule = RULES.filter(function (r) { return r.id === id; })[0];
      if (!rule) return;
      if (rule.test(e.target.value || '', e.target)) clearError(rule, e.target);
      else showError(rule, e.target);
    }, true);
    form.addEventListener('input', function (e) {
      if (!attempted) return;
      var id = e.target.id;
      var rule = RULES.filter(function (r) { return r.id === id; })[0];
      if (rule && rule.test(e.target.value || '', e.target)) clearError(rule, e.target);
    });
    form.addEventListener('submit', function (e) {
      attempted = true;
      var problems = validate(false);
      if (problems.length) {
        e.preventDefault();
        renderSummary(problems);
        return;
      }
      renderSummary([]);
      e.preventDefault();
      if (submitBtn) {
        submitBtn.setAttribute('data-busy', '');
        submitBtn.setAttribute('aria-disabled', 'true');
        submitBtn.disabled = true;
        if (label) label.textContent = 'Sending…';
      }
      var data = new FormData(form);
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      }).catch(function () {  })
        .then(function () { window.location.href = '/thank-you.html'; });
    });
    if (list) {
      list.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (!a) return;
        var el = document.getElementById(a.getAttribute('href').slice(1));
        if (el) {
          e.preventDefault();
          el.focus({ preventScroll: true });
          el.scrollIntoView({ block: 'center' });
        }
      });
    }
  }
  function initToTop() {
    var btn = $('[data-to-top]');
    if (!btn) return;
    var ticking = false;
    function update() {
      btn.hidden = window.pageYOffset < 700;
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    update();
  }
  function initCookie() {
    var bar = $('[data-cookie]');
    if (!bar) return;
    var KEY = 'dam-cookie-note';
    var seen = false;
    try { seen = window.localStorage.getItem(KEY) === '1'; } catch (err) { seen = false; }
    if (seen) { bar.hidden = true; return; }
    bar.hidden = false;
    $$('[data-cookie-ok]', bar).forEach(function (btn) {
      btn.addEventListener('click', function () {
        try { window.localStorage.setItem(KEY, '1'); } catch (err) {  }
        bar.hidden = true;
      });
    });
  }
  function initMisc() {
    var year = $('[data-year]');
    if (year) year.textContent = String(new Date().getFullYear());
    if (window.location.hash) {
      window.setTimeout(function () {
        var el = document.getElementById(window.location.hash.slice(1));
        if (el && el.classList.contains('proj-card')) {
          el.setAttribute('tabindex', '-1');
          el.focus({ preventScroll: true });
        }
      }, 260);
    }
  }
  function init() {
    initHeader();
    initProgress();
    initParallax();
    initMobileNav();
    initReveals();
    initCounters();
    initAccordions();
    initFilters();
    initBeforeAfter();
    initForm();
    initToTop();
    initCookie();
    initMisc();
    root.classList.add('is-ready');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.setTimeout(function () {
    if (!root.classList.contains('is-ready')) root.classList.add('reveal-fallback');
  }, 2200);
}());