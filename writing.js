/* Shared by the writing page and the archive page.
   The writing page (notes.html) is the only place pieces are written;
   the side panel and the archive are built from it. */
window.IM = (() => {
  const PANEL_MAX = 10;
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const esc = (t) => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // A piece's title, or its opening words when it has none
  const titleOf = (a) => {
    const h = a.querySelector('h2');
    if (h && h.textContent.trim()) return h.textContent.trim();
    const words = ((a.querySelector('.text') || {}).textContent || '').trim().split(/\s+/);
    return words.slice(0, 8).join(' ') + (words.length > 8 ? '…' : '');
  };

  // Read every piece from a document: id, title, date
  const collect = (doc) => [...doc.querySelectorAll('article.note')].map(a => {
    const t = a.querySelector('time.date');
    const iso = (t && t.getAttribute('datetime')) || '';
    const [y, m, d] = iso.split('-').map(Number);
    return { id: a.id, title: titleOf(a), iso, y, m, d };
  }).filter(n => n.id && n.y).sort((a, b) => b.iso.localeCompare(a.iso));

  // Date format: 1 September, 2026
  const fullDate = (n) => `${n.d} ${MONTHS[n.m - 1]}, ${n.y}`;

  // Write every piece's date from its datetime, so only datetime="YYYY-MM-DD" needs filling in
  const formatDates = (doc) => doc.querySelectorAll('time.date[datetime]').forEach(t => {
    const [y, m, d] = t.getAttribute('datetime').split('-').map(Number);
    if (y && m && d) t.textContent = fullDate({ y, m, d });
  });

  // Side panel: newest ten titles under their month; from ten pieces on, a See all link
  const renderPanel = (items, base) => {
    const box = document.getElementById('side-list');
    if (!box) return;
    let html = '', month = '';
    items.slice(0, PANEL_MAX).forEach(n => {
      const key = `${MONTHS[n.m - 1]} ${n.y}`;
      if (key !== month) {
        if (month) html += '</ul>';
        html += `<h3 class="side-month">${key}</h3><ul class="side-titles">`;
        month = key;
      }
      html += `<li><a href="${base}#${esc(n.id)}" title="${esc(n.title)}">${esc(n.title)}</a><time datetime="${esc(n.iso)}">${n.d} ${MONTHS[n.m - 1].slice(0, 3)}</time></li>`;
    });
    if (month) html += '</ul>';
    if (items.length >= PANEL_MAX) html += '<a class="side-all" href="archive.html">See all</a>';
    box.innerHTML = html;
  };

  // Archive: year, then month, then title and date
  const renderArchive = (items, el) => {
    let html = '', year = 0, month = 0;
    items.forEach(n => {
      if (n.y !== year) {
        if (month) html += '</ul>';
        html += `<h2 class="arc-year">${n.y}</h2>`;
        year = n.y; month = 0;
      }
      if (n.m !== month) {
        if (month) html += '</ul>';
        html += `<h3 class="arc-month">${MONTHS[n.m - 1]}</h3><ul class="arc-list">`;
        month = n.m;
      }
      html += `<li><a href="notes.html#${esc(n.id)}">${esc(n.title)}</a><time datetime="${esc(n.iso)}">${n.d} ${MONTHS[n.m - 1].slice(0, 3)}</time></li>`;
    });
    if (month) html += '</ul>';
    el.innerHTML = html || '<p class="arc-empty">Nothing published yet.</p>';
  };

  // Where a visitor came from: worked out on the first page of the visit and kept for the visit,
  // so it is still known when they subscribe on a later page.
  const siteName = (host) => {
    host = host.replace(/^www\./, '');
    const known = {
      'linkedin.com': 'LinkedIn', 'lnkd.in': 'LinkedIn',
      'substack.com': 'Substack',
      't.co': 'X', 'x.com': 'X', 'twitter.com': 'X',
      'facebook.com': 'Facebook', 'm.facebook.com': 'Facebook', 'l.facebook.com': 'Facebook',
      'instagram.com': 'Instagram', 'l.instagram.com': 'Instagram',
      'mail.google.com': 'Gmail'
    };
    if (known[host]) return known[host];
    if (/(^|\.)google\./.test(host)) return 'Google';
    if (/(^|\.)bing\.com$/.test(host)) return 'Bing';
    if (/\.substack\.com$/.test(host)) return 'Substack';
    return host;
  };
  try {
    if (!sessionStorage.getItem('came_from')) {
      const tag = new URLSearchParams(location.search).get('utm_source');
      const ref = document.referrer ? new URL(document.referrer).hostname : '';
      let cameFrom = 'Direct';
      if (tag) cameFrom = tag;
      else if (ref && ref !== location.hostname) cameFrom = siteName(ref);
      sessionStorage.setItem('came_from', cameFrom);
    }
  } catch (e) {}
  const cameFrom = () => { try { return sessionStorage.getItem('came_from') || 'Direct'; } catch (e) { return 'Direct'; } };

  // Subscribe form (side panel)
  const subscribe = (root = document) => {
    // Sign-ups go to the "Letters Sign Ups" Google Sheet through this Apps Script web app.
    const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzw9wyXwMTSFJONKj966KFxY6Oro766nk0WeEp7Fhz71z_beQZRb3x3Um3kJ_GO4t6YxA/exec';
    root.querySelectorAll('form.sub-form').forEach(form => {
      const input = form.querySelector('input[type=email]');
      const msg = form.querySelector('.sub-msg');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.className = 'sub-msg'; msg.textContent = '';
        const email = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          msg.className = 'sub-msg err'; msg.textContent = 'Please enter a valid email address.'; input.focus(); return;
        }
        if (!ENDPOINT) {
          msg.className = 'sub-msg err'; msg.textContent = 'Sign-ups are not connected yet.'; return;
        }
        try {
          await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({
            email,
            device: window.matchMedia('(max-width: 768px)').matches ? 'Mobile' : 'Desktop',
            page: location.pathname + location.hash,
            came_from: cameFrom()
          }) });
          if (form.dataset.redirect) { location.href = form.dataset.redirect; return; }
          form.innerHTML = '<p class="sub-done">Thank you. New pieces will come to your inbox.</p>';
        } catch (err) {
          msg.className = 'sub-msg err'; msg.textContent = 'Something went wrong. Please try again.';
        }
      });
    });
  };

  // Subscribe bar fixed to the bottom of pages that have no subscribe panel of their own
  // (videos, archive). Same form and sign-up sheet as the writing page.
  const subBar = () => {
    if (document.querySelector('.sub-bar, form.sub-form')) return;
    const st = document.createElement('style');
    st.textContent = '.sub-bar{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#fff;border-top:1px solid #e3e5e8;padding:10px 16px calc(12px + env(safe-area-inset-bottom))}'
      + '.sub-bar-in{max-width:640px;margin:0 auto}'
      + '.sub-bar .side-p{font-family:inherit;font-size:15px;margin:0 0 4px;color:var(--ink-soft,#5a6474)}'
      + '.sub-bar .sub-row{display:flex;gap:8px;align-items:stretch}'
      + '.sub-bar .sub-row label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
      + '.sub-bar .sub-row input{flex:1 1 auto;width:0;font:inherit;font-size:16px;color:var(--ink,#000);background:transparent;border:0;border-bottom:1px solid #c9ccd2;border-radius:0;padding:8px 0;min-height:40px}'
      + '.sub-bar .sub-row input:focus{outline:none;border-bottom-color:var(--ink,#000)}'
      + '.sub-bar .sub-row button{flex:none;font:inherit;font-size:15px;font-weight:600;color:var(--ink-soft,#5a6474);background:#fff;border:1px solid #c9ccd2;border-radius:4px;padding:0 14px;min-height:40px;cursor:pointer}'
      + '.sub-bar .sub-row button:hover{border-color:#8f949c;color:var(--ink,#000)}'
      + '.sub-bar .sub-msg{font-size:15px;margin-top:6px;color:var(--ink-soft,#5a6474)}.sub-bar .sub-msg:empty{display:none}.sub-bar .sub-msg.err{color:#a3261b}'
      + '.sub-bar .sub-done{margin:0;font-size:16px;color:var(--ink,#000)}'
      + 'body{padding-bottom:92px}';
    document.head.appendChild(st);
    const bar = document.createElement('section');
    bar.className = 'sub-bar';
    bar.setAttribute('aria-label', 'Subscribe');
    bar.innerHTML = '<div class="sub-bar-in"><form class="sub-form" novalidate><p class="side-p">Get new writing and videos in your inbox</p>'
      + '<div class="sub-row"><label for="sub-email-bar">Email</label><input id="sub-email-bar" name="email" type="email" autocomplete="email" placeholder="Your email" required>'
      + '<button type="submit">Subscribe</button></div><div class="sub-msg" role="status"></div></form></div>';
    document.body.appendChild(bar);
    subscribe(bar);
  };

  return { collect, renderPanel, renderArchive, subscribe, subBar, formatDates, fullDate };
})();
