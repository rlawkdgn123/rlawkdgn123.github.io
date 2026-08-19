(function () {
  'use strict';

  var LANG_KEY = 'kjh-portfolio-lang';
  var state = { lang: 'ko', data: null, filter: 'all' };

  /* ---------- helpers ---------- */

  function t(key) {
    var dict = window.I18N[state.lang] || window.I18N.ko;
    return dict[key] != null ? dict[key] : key;
  }

  // Pick the localized string out of a {ko, en} pair. Falls back to Korean,
  // since Korean is the source of truth and always present.
  function L(value) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    return value[state.lang] || value.ko || value.en || '';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function detectLang() {
    var stored = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch (e) { /* private mode */ }
    if (stored === 'ko' || stored === 'en') return stored;
    return (navigator.language || '').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
  }

  function storeLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  }

  /* ---------- visible projects ---------- */

  function visibleProjects() {
    return state.data.projects
      .filter(function (p) { return !p.hidden; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  /* ---------- static strings ---------- */

  function applyStaticStrings() {
    document.documentElement.lang = t('htmlLang');
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    var opts = document.querySelectorAll('.lang-opt');
    for (var j = 0; j < opts.length; j++) {
      var isActive = opts[j].getAttribute('data-lang') === state.lang;
      opts[j].classList.toggle('is-active', isActive);
    }
  }

  /* ---------- hero + profile facts ---------- */

  function emailAddress() {
    var e = state.data.profile.email;
    return e.user + '@' + e.domain;
  }

  function renderProfile() {
    var p = state.data.profile;

    document.getElementById('hero-name').textContent = L(p.name);
    document.getElementById('hero-sub').textContent = L(p.nameSub) + ' · ' + p.birth;
    document.getElementById('hero-tagline').textContent = L(p.tagline);
    document.getElementById('hero-intro').textContent = L(p.intro);

    var photo = document.getElementById('profile-photo');
    if (p.photo) {
      photo.src = p.photo;
      photo.alt = L(p.name);
    } else {
      // No photo on disk yet — fall back to an initials monogram.
      photo.remove();
      var box = document.querySelector('.hero-photo');
      if (box && !box.querySelector('.photo-fallback')) {
        box.appendChild(el('div', 'photo-fallback', 'KJH'));
      }
    }

    // Email is assembled at runtime so it never sits in the HTML as plain text.
    var address = emailAddress();
    document.getElementById('hero-email').textContent = address;
    document.getElementById('footer-email').textContent = address;

    document.getElementById('hero-github').href = p.github;
    document.getElementById('hero-notion').href = p.notion;
    document.getElementById('footer-github').href = p.github;
    document.getElementById('footer-notion').href = p.notion;
    document.getElementById('footer-name').textContent =
      L(p.name) + ' · ' + new Date().getFullYear();

    // Education — newest first, current studies marked.
    var eduBox = document.getElementById('f-education');
    clear(eduBox);
    p.education.forEach(function (item) {
      var li = el('li', 'fact-item' + (item.current ? ' is-current' : ''));
      li.appendChild(el('span', null, L(item)));
      eduBox.appendChild(li);
    });

    // Awards
    var awardBox = document.getElementById('f-awards');
    clear(awardBox);
    p.awards.forEach(function (item) {
      awardBox.appendChild(el('li', 'fact-item', L(item)));
    });

    // Certifications — name plus grade on one line.
    var certBox = document.getElementById('f-certs');
    clear(certBox);
    p.certifications.forEach(function (item) {
      var li = el('li', 'fact-item fact-row');
      li.appendChild(el('span', null, L(item.name)));
      li.appendChild(el('span', 'fact-grade', L(item.grade)));
      certBox.appendChild(li);
    });

    // Military service
    var milBox = document.getElementById('f-military');
    clear(milBox);
    milBox.appendChild(el('li', 'fact-item', L(p.military)));

    // Skills
    fillChips('f-languages', p.skills.languages);
    fillChips('f-engines', p.skills.engines);
    fillChips('f-tools', p.skills.tools);
  }

  function fillChips(id, list) {
    var box = document.getElementById(id);
    clear(box);
    list.forEach(function (item) {
      box.appendChild(el('li', 'chip', L(item)));
    });
  }

  /* ---------- about me ---------- */

  function renderAboutMe() {
    var p = state.data.profile;
    var view = document.getElementById('view-detail');
    clear(view);

    var wrap = el('div', 'wrap wrap-narrow');

    var back = el('a', 'back-link', '← ' + t('backToHome'));
    back.href = '#/';
    wrap.appendChild(back);

    var head = el('header', 'detail-head about-head');
    if (p.photo) {
      var portrait = el('div', 'about-portrait');
      var img = el('img');
      img.src = p.photo;
      img.alt = L(p.name);
      portrait.appendChild(img);
      head.appendChild(portrait);
    }
    var headText = el('div');
    headText.appendChild(el('h1', 'detail-title', t('aboutMe')));
    headText.appendChild(el('p', 'detail-summary', t('aboutMeLead')));
    head.appendChild(headText);
    wrap.appendChild(head);

    var content = el('div', 'detail-content about-content');
    (p.history || []).forEach(function (section) {
      var sec = el('section', 'detail-section');
      sec.appendChild(el('h2', 'detail-heading', L(section.heading)));
      // Blank lines in the source become separate paragraphs.
      L(section.prose).split('\n\n').forEach(function (para) {
        if (para.trim()) sec.appendChild(el('p', 'detail-prose', para.trim()));
      });
      content.appendChild(sec);
    });

    var contact = el('div', 'about-contact');
    contact.appendChild(el('span', 'about-contact-label', t('contactLabel')));
    var links = el('div', 'detail-links');
    [
      { href: 'mailto:' + emailAddress(), label: emailAddress(), external: false },
      { href: p.github, label: t('linkGithub'), external: true },
      { href: p.notion, label: t('linkNotion'), external: true }
    ].forEach(function (l) {
      var a = el('a', 'btn btn-sm', l.label);
      a.href = l.href;
      if (l.external) { a.target = '_blank'; a.rel = 'noopener'; }
      links.appendChild(a);
    });
    contact.appendChild(links);
    content.appendChild(contact);

    wrap.appendChild(content);
    view.appendChild(wrap);
  }

  /* ---------- project list ---------- */

  function renderFilters() {
    var box = document.getElementById('project-filters');
    clear(box);

    var options = [{ key: 'all', label: t('filterAll') }, { key: 'featured', label: t('filterFeatured') }];
    Object.keys(state.data.orgs).forEach(function (key) {
      options.push({ key: key, label: L(state.data.orgs[key]) });
    });

    options.forEach(function (opt) {
      var btn = el('button', 'filter-btn', opt.label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(state.filter === opt.key));
      if (state.filter === opt.key) btn.classList.add('is-active');
      btn.addEventListener('click', function () {
        state.filter = opt.key;
        renderFilters();
        renderGrid();
      });
      box.appendChild(btn);
    });
  }

  function matchesFilter(project) {
    if (state.filter === 'all') return true;
    if (state.filter === 'featured') return !!project.featured;
    return project.org === state.filter;
  }

  function renderGrid() {
    var grid = document.getElementById('project-grid');
    clear(grid);

    visibleProjects().filter(matchesFilter).forEach(function (project) {
      grid.appendChild(projectCard(project));
    });
  }

  function statusBadge(project) {
    var status = state.data.statuses[project.status];
    var badge = el('span', 'badge badge-status status-' + project.status, status ? L(status) : project.status);
    return badge;
  }

  function projectCard(project) {
    var card = el('a', 'project-card');
    card.href = '#/project/' + project.id;

    if (project.images && project.images.length) {
      var thumbBox = el('div', 'card-thumb');
      var thumb = el('img');
      thumb.src = project.images[0];
      thumb.alt = L(project.title);
      thumb.loading = 'lazy';
      thumbBox.appendChild(thumb);
      card.appendChild(thumbBox);
      card.classList.add('has-thumb');
    }

    var head = el('div', 'card-head');
    head.appendChild(statusBadge(project));
    if (project.award) head.appendChild(el('span', 'badge badge-award', L(project.award)));
    card.appendChild(head);

    card.appendChild(el('h3', 'project-title', L(project.title)));

    var metaLine = [L(state.data.orgs[project.org])];
    if (project.period) metaLine.push(project.period);
    card.appendChild(el('p', 'project-meta', metaLine.join(' · ')));

    if (project.summary) card.appendChild(el('p', 'project-summary', L(project.summary)));

    if (project.tags && project.tags.length) {
      var tagBox = el('ul', 'chips chips-sm');
      project.tags.forEach(function (tag) { tagBox.appendChild(el('li', 'chip', tag)); });
      card.appendChild(tagBox);
    }

    var foot = el('div', 'card-foot');
    foot.appendChild(el('span', 'card-cta', t('viewDetail')));
    card.appendChild(foot);

    return card;
  }

  /* ---------- project detail ---------- */

  function metaRow(label, value) {
    if (!value) return null;
    var row = el('div', 'meta-row');
    row.appendChild(el('dt', 'meta-label', label));
    row.appendChild(el('dd', 'meta-value', value));
    return row;
  }

  function renderSectionItems(items, depth) {
    var list = el('ul', 'detail-list depth-' + depth);
    items.forEach(function (item) {
      var li = el('li', 'detail-item');
      li.appendChild(el('span', 'detail-text', L(item)));
      if (item.prose) li.appendChild(el('p', 'detail-prose', L(item.prose)));
      if (item.children && item.children.length) {
        li.appendChild(renderSectionItems(item.children, depth + 1));
      }
      list.appendChild(li);
    });
    return list;
  }

  function renderDetail(project) {
    var view = document.getElementById('view-detail');
    clear(view);

    var wrap = el('div', 'wrap');

    var back = el('a', 'back-link', '← ' + t('backToList'));
    back.href = '#/';
    wrap.appendChild(back);

    var head = el('header', 'detail-head');
    var badges = el('div', 'card-head');
    badges.appendChild(statusBadge(project));
    if (project.award) badges.appendChild(el('span', 'badge badge-award', L(project.award)));
    badges.appendChild(el('span', 'badge badge-org', L(state.data.orgs[project.org])));
    head.appendChild(badges);
    head.appendChild(el('h1', 'detail-title', L(project.title)));
    if (project.summary) head.appendChild(el('p', 'detail-summary', L(project.summary)));

    if (project.tags && project.tags.length) {
      var tagBox = el('ul', 'chips');
      project.tags.forEach(function (tag) { tagBox.appendChild(el('li', 'chip', tag)); });
      head.appendChild(tagBox);
    }
    wrap.appendChild(head);

    var body = el('div', 'detail-body');

    /* --- left: meta + links --- */
    var aside = el('aside', 'detail-aside');
    var metaBox = el('dl', 'meta-list');
    var period = project.period || '';
    if (project.periodNote) period = period ? period + ' (' + L(project.periodNote) + ')' : L(project.periodNote);

    [
      metaRow(t('metaPeriod'), period),
      metaRow(t('metaEngine'), L(project.engine)),
      metaRow(t('metaRole'), L(project.role)),
      metaRow(t('metaTeam'), L(project.teamSize)),
      metaRow(t('metaTask'), L(project.task)),
      metaRow(t('metaAssets'), L(project.assets))
    ].forEach(function (row) { if (row) metaBox.appendChild(row); });
    aside.appendChild(metaBox);

    var links = [
      { href: project.links && project.links.github, label: t('linkGithub') },
      { href: project.links && project.links.youtube, label: t('linkYoutube') },
      { href: project.links && project.links.download, label: t('linkDownload') },
      { href: project.notion, label: t('linkNotion') }
    ].filter(function (l) { return !!l.href; });

    if (links.length) {
      var linkBox = el('div', 'detail-links');
      links.forEach(function (l) {
        var a = el('a', 'btn btn-sm', l.label);
        a.href = l.href;
        a.target = '_blank';
        a.rel = 'noopener';
        linkBox.appendChild(a);
      });
      aside.appendChild(linkBox);
    }
    body.appendChild(aside);

    /* --- right: sections --- */
    var content = el('div', 'detail-content');

    if (project.images && project.images.length) {
      var gallery = el('div', 'gallery');
      project.images.forEach(function (src, i) {
        var fig = el('figure', 'gallery-item');
        var img = el('img');
        img.src = src;
        img.alt = L(project.title) + ' — ' + (i + 1);
        img.loading = 'lazy';
        fig.appendChild(img);
        gallery.appendChild(fig);
      });
      content.appendChild(gallery);
    }

    if (project.note) {
      var note = el('div', 'callout');
      note.appendChild(el('strong', 'callout-label', t('noteLabel')));
      note.appendChild(el('p', 'callout-body', L(project.note)));
      content.appendChild(note);
    }

    if (project.sections && project.sections.length) {
      project.sections.forEach(function (section) {
        var sec = el('section', 'detail-section');
        sec.appendChild(el('h2', 'detail-heading', L(section.heading)));
        if (section.prose) sec.appendChild(el('p', 'detail-prose', L(section.prose)));
        if (section.items && section.items.length) {
          sec.appendChild(renderSectionItems(section.items, 0));
        }
        content.appendChild(sec);
      });
    } else {
      var pending = el('div', 'pending');
      pending.appendChild(el('h2', 'pending-title', t('contentPending')));
      pending.appendChild(el('p', 'pending-body', t('contentPendingBody')));
      content.appendChild(pending);
    }

    body.appendChild(content);
    wrap.appendChild(body);
    view.appendChild(wrap);
  }

  /* ---------- routing ---------- */

  function currentRoute() {
    var hash = location.hash || '#/';
    if (/^#\/about-me/.test(hash)) return { name: 'about' };
    var match = hash.match(/^#\/project\/([\w-]+)/);
    return match ? { name: 'detail', id: match[1] } : { name: 'home' };
  }

  function findProject(id) {
    for (var i = 0; i < state.data.projects.length; i++) {
      if (state.data.projects[i].id === id) return state.data.projects[i];
    }
    return null;
  }

  function route(preserveScroll) {
    var r = currentRoute();
    var home = document.getElementById('view-home');
    var detail = document.getElementById('view-detail');

    if (r.name === 'about') {
      renderAboutMe();
      home.hidden = true;
      detail.hidden = false;
      document.title = t('aboutMe') + ' — ' + L(state.data.profile.name);
      if (!preserveScroll) window.scrollTo(0, 0);
      return;
    }

    if (r.name === 'detail') {
      var project = findProject(r.id);
      if (!project) { location.replace('#/'); return; }
      renderDetail(project);
      home.hidden = true;
      detail.hidden = false;
      document.title = L(project.title) + ' — ' + L(state.data.profile.name);
      if (!preserveScroll) window.scrollTo(0, 0);
      return;
    }

    home.hidden = false;
    detail.hidden = true;
    clear(detail);
    document.title = t('siteTitle');

    // Plain "#about" anchors scroll to the section once home is visible again.
    // (The browser can't do this itself when it arrives from a hidden detail view.)
    var anchor = (location.hash || '').match(/^#([\w-]+)$/);
    if (anchor) {
      var target = document.getElementById(anchor[1]);
      if (target) { target.scrollIntoView(); return; }
    }
    if (!preserveScroll) window.scrollTo(0, 0);
  }

  /* ---------- render all ---------- */

  function renderAll(preserveScroll) {
    applyStaticStrings();
    renderProfile();
    renderFilters();
    renderGrid();
    route(preserveScroll);
  }

  /* ---------- boot ---------- */

  function boot() {
    state.lang = detectLang();

    document.getElementById('lang-toggle').addEventListener('click', function () {
      state.lang = state.lang === 'ko' ? 'en' : 'ko';
      storeLang(state.lang);
      renderAll(true);
    });

    window.addEventListener('hashchange', function () { route(false); });

    fetch('data/projects.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.data = data;
        renderAll(false);
      })
      .catch(function (err) {
        var main = document.getElementById('main');
        clear(main);
        var box = el('div', 'wrap');
        box.appendChild(el('h1', null, 'Failed to load portfolio data'));
        box.appendChild(el('p', null, String(err)));
        main.appendChild(box);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
