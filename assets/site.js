(function () {
  var root = document.documentElement;

  // Theme toggle (initial theme is set inline in <head> to avoid a flash).
  var themeBtn = document.getElementById('themeToggle');
  function syncTheme() {
    var dark = root.classList.contains('dark');
    themeBtn.innerHTML = dark ? '<i class="fas fa-sun" aria-hidden="true"></i>' : '<i class="fas fa-moon" aria-hidden="true"></i>';
    themeBtn.setAttribute('aria-pressed', String(dark));
  }
  if (themeBtn) {
    syncTheme();
    themeBtn.addEventListener('click', function () {
      root.classList.toggle('dark');
      try { localStorage.setItem('dark', String(root.classList.contains('dark'))); } catch (e) {}
      syncTheme();
    });
  }

  // Mobile menu.
  var topbar = document.getElementById('topbar');
  var menuBtn = document.getElementById('menuBtn');
  function setMenu(open) {
    topbar.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    var icon = menuBtn.querySelector('i');
    if (icon) { icon.classList.toggle('fa-bars', !open); icon.classList.toggle('fa-xmark', open); }
  }
  if (menuBtn && topbar) {
    menuBtn.addEventListener('click', function () { setMenu(!topbar.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (e.composedPath().indexOf(topbar) === -1) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 920) setMenu(false); });
  }

  // News: show all / fewer.
  var news = document.getElementById('newsList');
  var newsBtn = document.getElementById('newsBtn');
  if (news && newsBtn) {
    if (news.children.length <= 6) newsBtn.hidden = true;
    newsBtn.addEventListener('click', function () {
      var open = news.classList.toggle('expanded');
      newsBtn.textContent = open ? 'Show fewer' : 'Show all news';
      newsBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Publication filters.
  var filterBtns = document.querySelectorAll('#pubFilters button');
  var pubs = document.querySelectorAll('#pubList .pub');
  var years = document.querySelectorAll('#pubList .pub-year');
  var count = document.getElementById('pubCount');
  function applyFilter(f) {
    var shown = 0;
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === f)); });
    pubs.forEach(function (p) {
      var match = f === 'all' || (p.dataset.topic || '').split(' ').indexOf(f) !== -1;
      p.hidden = !match;
      if (match) shown++;
    });
    years.forEach(function (y) {
      y.hidden = !document.querySelector('#pubList .pub[data-year="' + y.dataset.year + '"]:not([hidden])');
    });
    if (count) count.textContent = shown + (shown === 1 ? ' entry' : ' entries');
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () { applyFilter(btn.dataset.f); });
  });
  if (filterBtns.length) {
    var params = new URLSearchParams(location.search);
    var start = params.get('topic');
    if (start && document.querySelector('#pubFilters button[data-f="' + start + '"]')) applyFilter(start);
  }

  // BibTeX toggle and copy.
  document.querySelectorAll('.bib-btn').forEach(function (btn) {
    var box = btn.closest('.pub').querySelector('.bib');
    if (!box) return;
    btn.addEventListener('click', function () {
      box.hidden = !box.hidden;
      btn.setAttribute('aria-expanded', String(!box.hidden));
    });
    var copy = box.querySelector('.copy-btn');
    copy.addEventListener('click', function () {
      var text = box.querySelector('pre').textContent;
      function done() { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy'; }, 1500); }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
    });
  });
})();
