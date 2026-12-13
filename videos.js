/* Videos: the only place to add a video is the lists below, newest first.
   Each video:  { title: '...', date: 'YYYY-MM-DD', url: 'the YouTube link', thumb: 'img/videos/your-picture.jpg (optional)' }
   A YouTube link (watch, youtu.be or shorts) plays right in its box, and its picture from YouTube is used unless you give a thumb.
   Any other link opens where the video is hosted.
   soon: videos that are still private on YouTube. They show in the Coming soon section and do not play.
   (Optional tkey: a name for its transcript in transcripts.js while it has no link yet.)
   Give each one kind: 'long' or 'shorts' for its picture shape, and scheduled: 'YYYY-MM-DD' for the day it goes live (shown on its card).
   Nothing else to do when it goes public: each time the page opens it asks YouTube whether the video is public yet,
   and if it is, the video moves up to long or shorts by itself, and shows its scheduled day as its date. (You can also move the line by hand; then set its date to the day it went live.) */
window.VIDEOS = {
  shorts: [
    { title: 'How to find your own creative style as a beginner', date: '2026-12-04', url: 'https://youtube.com/shorts/1uL1t3Yzhuc', thumb: 'img/videos/short-9.jpg' },
    { title: 'Our online presence is like a shophouse', date: '2026-12-04', url: 'https://youtube.com/shorts/6Hk2B9XLv-s', thumb: 'img/videos/short-5.jpg' },
    { title: 'How I naturally stopped people pleasing', date: '2026-12-04', url: 'https://youtube.com/shorts/71-zR_35rjI', thumb: 'img/videos/short-3.jpg' },
    { title: 'Now I realise it was not about the gear', date: '2026-11-25', url: 'https://youtu.be/odSNW7znj14', thumb: 'img/videos/short-1.jpg' },
    { title: 'Identity, becoming – we never stop becoming something new', date: '2026-11-24', url: 'https://youtu.be/vcFURRJd5uM', thumb: 'img/videos/short-2.jpg' }
  ],
  long: [
    { title: 'You’ll never finish finding your creative style, and that’s good', date: '2026-12-13', url: 'https://youtu.be/HhJ34vJASpU', thumb: 'img/videos/long-3.jpg' },
    { title: 'Can’t find your creative style? Do this first.', date: '2026-12-12', url: 'https://youtu.be/apXz9AiXhgk', thumb: 'img/videos/long-2.jpg' },
    { title: 'I didn’t realise how much of a startup (or any online business) is creating content', date: '2026-11-24', url: 'https://youtu.be/p7-MUbd5IA8', thumb: 'img/videos/long-1.jpg' }
  ],
  soon: [
  ]
};

window.VID = (() => {
  const ROW_MAX = 10;
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return y ? `${d} ${MONTHS[m - 1]}, ${y}` : ''; };
  const sorted = (list) => [...list].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  // The YouTube id from any YouTube link (watch, youtu.be or shorts), or the id itself
  const ytId = (v) => {
    if (v.youtube) return v.youtube;
    const m = String(v.url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    return m ? m[1] : '';
  };

  const picture = (v, kind) => {
    const id = ytId(v);
    const src = v.thumb || (id ? `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${kind === 'shorts' ? 'oar2' : 'hqdefault'}.jpg` : '');
    return src ? `<img src="${esc(src)}" alt="" loading="lazy">` : '';
  };

  // Preview mode: only when the page is opened inside Claude (the artifact), never on ilonamelnychuk.com.
  // It lets the owner open the video page of a Coming soon video to see how it will look.
  const PREVIEW = /claudeusercontent\.com$|claude\.ai$/.test(location.hostname);

  // Transcripts live in transcripts.js, keyed by YouTube id
  const transcriptOf = (id) => { const t = (window.TRANSCRIPTS || {})[id]; return t && t.length ? t : null; };
  const findVideo = (id) => {
    const all = [].concat(window.VIDEOS.shorts || [], window.VIDEOS.long || [], window.VIDEOS.soon || []);
    return all.find(v => (ytId(v) && ytId(v) === id) || v.tkey === id) || null;
  };
  // A box under the video: first two lines of the transcript, and See more to open all of it
  const snippet = (id) => {
    const tr = id && transcriptOf(id);
    if (!tr) return '';
    return `<button type="button" class="v-trsnip" data-tr="${esc(id)}" aria-label="Read the full transcript"><span class="v-trsnip-label">Transcript</span><span class="v-trsnip-text">${esc(tr[0].text)}</span><span class="v-trmore">See more</span></button>`;
  };
  // The same box on a Coming soon card: nothing to open until the video is live
  const snippetOff = (id) => {
    const tr = id && transcriptOf(id);
    if (!tr) return '';
    return `<div class="v-trsnip-off"><span class="v-trsnip-label">Transcript</span><span class="v-trsnip-text">${esc(tr[0].text)}</span><span class="v-trmore">See more</span></div>`;
  };
  const trLines = (tr, clickable) => tr.map(e => {
    const stamp = !e.t ? '' : (clickable
      ? `<button type="button" class="v-ts" data-s="${Number(e.s) || 0}">${esc(e.t)}</button>`
      : `<span class="v-trt">${esc(e.t)}</span>`) + ' ';
    return `<p class="v-trline">${stamp}<span class="v-trx">${esc(e.text)}</span></p>`;
  }).join('');

  // Styles for the transcript button, the transcript pop-up and the panel beside the big video
  const css = `
.v-trsnip{display:block;width:100%;margin-top:10px;padding:10px 12px;text-align:left;font-family:'Roboto',Arial,sans-serif;color:#0f0f0f;background:#f6f6f8;border:1px solid #e3e5e8;border-radius:6px;cursor:pointer;transition:border-color .2s ease,background .2s ease}
.v-trsnip:hover{border-color:#c9ccd2;background:#f1f1f5}
.v-trsnip:focus-visible,.v-ts:focus-visible{outline:2px solid #5a55c8;outline-offset:2px}
.v-trsnip-label{display:block;margin-bottom:4px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#5a55c8}
.v-trsnip-text{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:1.45;color:#3c3c3c}
.v-trmore{display:inline-block;margin-top:6px;font-size:13px;font-weight:500;color:#6b6f76;text-decoration:underline;text-decoration-color:rgba(107,111,118,.4);text-underline-offset:3px}
.v-trsnip:hover .v-trmore{color:#3c3c3c;text-decoration-color:#3c3c3c}
.v-trsnip-off{display:block;width:100%;margin-top:10px;padding:10px 12px;font-family:'Roboto',Arial,sans-serif;background:#f6f6f8;border:1px solid #e3e5e8;border-radius:6px}
.v-trsnip-off .v-trmore{color:#a3a7ad;text-decoration:none}
body.v-locked{overflow:hidden}
.v-trpop{position:fixed;inset:0;z-index:80;display:none;background:#fff}
.v-trpop.open{display:block}
.v-trbox{height:100%;overflow-y:auto;padding:96px 24px 80px;overscroll-behavior:contain}
.v-trbox:focus{outline:none}
.v-trinner{max-width:36em;margin:0 auto;font-family:'Roboto',Arial,sans-serif}
.v-trinner h2{font-weight:700;font-size:28px;line-height:1.2;letter-spacing:-.01em;margin:0 0 10px;text-wrap:balance;color:#0f0f0f}
.v-trmeta{font-size:15px;color:#606060;margin:0 0 32px}
.v-trinner .v-trline{font-size:18px;line-height:1.6;color:#0f0f0f;margin:0 0 1.1em}
.v-trt{font-weight:700;color:#5a55c8;font-variant-numeric:tabular-nums}
.v-trback{position:fixed;top:clamp(12px,2.5vw,28px);right:clamp(12px,3vw,32px);font-family:'Roboto',Arial,sans-serif;font-size:15px;color:#606060;background:#fff;border:0;border-radius:4px;padding:10px 12px;min-height:44px;cursor:pointer}
.v-trback:hover{color:#0f0f0f}
.v-bigview{overflow-y:auto}
.v-bigview.has-tr{align-items:flex-start}
.v-bigmain{display:flex;flex-direction:column;align-items:center;gap:24px;width:100%}
.v-bigmain.has-tr .v-bigframe-long{width:min(1100px,100%,calc((100vh - 220px) * 16 / 9))}
.v-bigtr{flex:none;width:min(720px,100%);padding-bottom:48px}
.v-bigtr-in{font-family:'Roboto',Arial,sans-serif}
.v-bigframe img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.v-bigframe .v-soon-tag{top:12px;left:12px;font-size:13px;padding:4px 10px}
.v-bigtr-title{font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-.005em;color:#0f0f0f;margin:0 0 6px;text-wrap:balance}
.v-bigtr-meta{font-size:14px;color:#606060;margin:0 0 24px}
.v-bigtr h3{font-size:18px;font-weight:700;color:#0f0f0f;margin:0 0 14px}
.v-bigtr .v-trline{font-size:15px;line-height:1.55;color:#0f0f0f;margin:0 0 1em}
.v-ts{font:inherit;font-weight:700;font-variant-numeric:tabular-nums;color:#5a55c8;background:none;border:0;padding:0;margin:0 4px 0 0;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(90,85,200,.35);text-underline-offset:3px}
.v-ts:hover{text-decoration-color:#5a55c8}
@media (max-width:720px){.v-bigtr .v-trline{font-size:16px}}`;
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // A YouTube video plays right in its box; any other link opens where the video is hosted
  const card = (v, kind) => {
    const id = ytId(v);
    if (id) {
      return `<div class="v-card">
      <span class="v-hold">
        <button type="button" class="v-pic v-pic-${kind} v-yt" data-yt="${esc(id)}" aria-label="Play ${esc(v.title)}">${picture(v, kind)}</button>
        <button type="button" class="v-big" data-yt="${esc(id)}" data-kind="${kind}" aria-label="Play ${esc(v.title)} bigger"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      </span>
      <span class="v-title">${esc(v.title)}</span>
      <time class="v-date" datetime="${esc(v.date)}">${date(v.date)}</time>
      ${snippet(id)}
    </div>`;
    }
    const external = v.url && v.url !== '#';
    return `<a class="v-card" href="${esc(v.url || '#')}"${external ? ' target="_blank" rel="noopener"' : ''}>
      <span class="v-pic v-pic-${kind}">${picture(v, kind)}</span>
      <span class="v-title">${esc(v.title)}</span>
      <time class="v-date" datetime="${esc(v.date)}">${date(v.date)}</time>
    </a>`;
  };

  const embed = (id, start) => `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1${start ? '&start=' + Number(start) : ''}&playsinline=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;

  // Tap a box to play it there; only one video plays at a time
  let playing = null;
  const stopBox = () => { if (playing) { playing.classList.remove('is-playing'); playing.innerHTML = playing.dataset.cover; playing = null; } };

  // Bigger: the video plays large on a white screen; Back or Esc returns to the page
  let big = null, lastFocus = null;
  const openBig = (id, kind, notYet) => {
    stopBox();
    const sv = notYet ? findVideo(id) : null;
    if (notYet) kind = sv && sv.kind === 'shorts' ? 'shorts' : 'long';
    if (!big) {
      big = document.createElement('div');
      big.className = 'v-bigview';
      big.setAttribute('role', 'dialog'); big.setAttribute('aria-modal', 'true'); big.setAttribute('aria-label', 'Video');
      big.innerHTML = '<button type="button" class="v-bigback">← Back to videos</button><div class="v-bigmain"><div class="v-bigframe"></div></div>';
      document.body.appendChild(big);
      big.querySelector('.v-bigback').addEventListener('click', closeBig);
      big.addEventListener('click', (e) => { if (e.target === big) closeBig(); });
    }
    lastFocus = document.activeElement;
    const f = big.querySelector('.v-bigframe');
    f.className = 'v-bigframe v-bigframe-' + kind;
    // not public yet (preview only): the picture with a Coming soon tag stands in for the player
    f.innerHTML = notYet
      ? `${sv && sv.thumb ? `<img src="${esc(sv.thumb)}" alt="">` : ''}<span class="v-soon-tag">Coming soon</span>`
      : embed(id);
    // transcript under the video; timestamps jump the video there
    const main = big.querySelector('.v-bigmain');
    const oldPanel = main.querySelector('.v-bigtr'); if (oldPanel) oldPanel.remove();
    const tr = transcriptOf(id);
    main.classList.toggle('has-tr', !!tr);
    big.classList.toggle('has-tr', !!tr);
    if (tr) {
      const panel = document.createElement('aside');
      panel.className = 'v-bigtr';
      panel.setAttribute('aria-label', 'Transcript');
      const when = sv ? (sv.scheduled ? `Coming on ${date(sv.scheduled)}` : 'Coming soon') : '';
      panel.innerHTML = `<div class="v-bigtr-in">${sv ? `<h2 class="v-bigtr-title">${esc(sv.title)}</h2><p class="v-bigtr-meta">${when}</p>` : ''}<h3>Transcript</h3>${trLines(tr, !notYet)}</div>`;
      panel.addEventListener('click', (e) => {
        const b = e.target.closest('.v-ts'); if (!b || notYet) return;
        f.innerHTML = embed(id, b.dataset.s);
      });
      main.appendChild(panel);
    }
    big.classList.add('open'); document.body.classList.add('locked');
    big.querySelector('.v-bigback').focus();
  };
  const closeBig = () => {
    if (!big) return;
    big.querySelector('.v-bigframe').innerHTML = '';
    big.classList.remove('open'); document.body.classList.remove('locked');
    if (lastFocus) lastFocus.focus();
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && big && big.classList.contains('open')) closeBig(); });

  // Transcript pop-up: a white page that reads like an article
  let trPop = null, trFrom = null;
  const openTr = (id) => {
    const tr = transcriptOf(id); if (!tr) return;
    const v = findVideo(id) || { title: '', date: '' };
    if (!trPop) {
      trPop = document.createElement('div');
      trPop.className = 'v-trpop';
      trPop.setAttribute('role', 'dialog'); trPop.setAttribute('aria-modal', 'true'); trPop.setAttribute('aria-label', 'Transcript');
      trPop.innerHTML = '<div class="v-trbox" tabindex="-1"><button type="button" class="v-trback">← Back to videos</button><div class="v-trinner"></div></div>';
      document.body.appendChild(trPop);
      trPop.querySelector('.v-trback').addEventListener('click', closeTr);
    }
    trPop.querySelector('.v-trinner').innerHTML =
      `<h2>${esc(v.title)}</h2><p class="v-trmeta">Transcript${v.date ? ' · ' + date(v.date) : ''}</p>${trLines(tr, false)}`;
    trFrom = document.activeElement;
    trPop.classList.add('open'); document.body.classList.add('v-locked');
    const box = trPop.querySelector('.v-trbox'); box.scrollTop = 0; box.focus({ preventScroll: true });
  };
  const closeTr = () => {
    if (!trPop) return;
    trPop.classList.remove('open'); document.body.classList.remove('v-locked');
    if (trFrom) trFrom.focus();
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (trPop && trPop.classList.contains('open')) { closeTr(); return; }
  });

  // Hover preview, like YouTube: after a moment the video plays silently in its box,
  // and the thumbnail comes back when the pointer leaves. Only on screens with a mouse,
  // and not inside Claude, where video players are blocked.
  const canPreview = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !/claudeusercontent\.com$|claude\.ai$/.test(location.hostname);
  const preview = (box) => {
    const id = encodeURIComponent(box.dataset.yt);
    const f = document.createElement('iframe');
    f.className = 'v-preview';
    f.title = 'Preview';
    f.setAttribute('tabindex', '-1');
    f.setAttribute('allow', 'autoplay; encrypted-media');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${id}`;
    f.addEventListener('load', () => setTimeout(() => f.classList.add('on'), 600));
    box.appendChild(f);
  };
  if (canPreview) {
    document.addEventListener('mouseover', (e) => {
      const box = e.target.closest('.v-yt');
      if (!box || box.classList.contains('is-playing') || box.dataset.hover) return;
      box.dataset.hover = '1';
      box._t = setTimeout(() => { if (box.dataset.hover && !box.classList.contains('is-playing')) preview(box); }, 500);
    });
    document.addEventListener('mouseout', (e) => {
      const box = e.target.closest('.v-yt');
      if (!box || box.contains(e.relatedTarget)) return;
      delete box.dataset.hover; clearTimeout(box._t);
      const f = box.querySelector('.v-preview'); if (f) f.remove();
    });
  }

  document.addEventListener('click', (e) => {
    const trBtn = e.target.closest('.v-trsnip');
    if (trBtn) {
      // See more: opens the video page, with the transcript under the video.
      const theCard = trBtn.closest('.v-card');
      const bigOne = theCard.querySelector('.v-big');
      if (bigOne) openBig(bigOne.dataset.yt, bigOne.dataset.kind);
      else if (PREVIEW && theCard.classList.contains('v-soon')) {
        // preview only: a video with a link gets its video page; one without a link opens the transcript page
        const sv = findVideo(trBtn.dataset.tr);
        if (sv && ytId(sv)) openBig(trBtn.dataset.tr, 'long', true); else openTr(trBtn.dataset.tr);
      }
      else openTr(trBtn.dataset.tr);
      return;
    }
    const bigBtn = e.target.closest('.v-big');
    if (bigBtn) { openBig(bigBtn.dataset.yt, bigBtn.dataset.kind); return; }
    const box = e.target.closest('.v-yt');
    if (!box || box.classList.contains('is-playing')) return;
    stopBox();
    clearTimeout(box._t); delete box.dataset.hover;
    const pv = box.querySelector('.v-preview'); if (pv) pv.remove();
    box.dataset.cover = box.innerHTML;
    box.innerHTML = embed(box.dataset.yt);
    box.classList.add('is-playing');
    playing = box;
  });

  // A row that scrolls sideways: newest ten, then a See all card
  const row = (el, kind, allPage) => {
    const items = sorted(window.VIDEOS[kind] || []);
    if (!items.length) { el.innerHTML = '<p class="v-empty">Nothing here yet.</p>'; return; }
    el.innerHTML = items.slice(0, ROW_MAX).map(v => card(v, kind)).join('');
    el.dispatchEvent(new Event('scroll'));  // arrows re-check after a redraw
  };

  // Is a Coming soon video public yet? Ask YouTube (its public embed check): 200 means yes,
  // 401 / 403 / 404 mean not yet. If the check cannot be made at all, leave things as they are.
  const CACHE_PUBLIC = 24 * 60 * 60 * 1000, CACHE_NOT_YET = 10 * 60 * 1000;
  const remember = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const recall = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const cached = (id) => {
    const t = Number(recall('vid-public-' + id) || 0), n = Number(recall('vid-notyet-' + id) || 0), now = Date.now();
    if (t && now - t < CACHE_PUBLIC) return true;
    if (n && now - n < CACHE_NOT_YET) return false;
    return null;
  };
  const isPublic = async (id) => {
    const c = cached(id);
    if (c !== null) return c;
    try {
      const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://youtu.be/' + id));
      if (r.ok) { remember('vid-public-' + id, String(Date.now())); return true; }
      if (r.status === 401 || r.status === 403 || r.status === 404) { remember('vid-notyet-' + id, String(Date.now())); return false; }
    } catch (e) {}
    return null;
  };
  // A video that is public moves from soon to long or shorts
  const promote = (v) => {
    const list = window.VIDEOS.soon, i = list.indexOf(v);
    if (i < 0) return;
    list.splice(i, 1);
    const kind = v.kind === 'shorts' ? 'shorts' : 'long';
    delete v.kind;
    // the date shown is the day it went live: the day it was scheduled for
    if (v.scheduled) v.date = v.scheduled;
    (window.VIDEOS[kind] = window.VIDEOS[kind] || []).push(v);
  };
  // Call before the first render: videos already known to be public move at once,
  // then YouTube is asked about the rest and the page is drawn again if any of them changed.
  const watch = (render) => {
    const soonList = window.VIDEOS.soon || [];
    soonList.slice().forEach(v => { const id = ytId(v); if (id && cached(id) === true) promote(v); });
    const waiting = (window.VIDEOS.soon || []).filter(v => ytId(v));
    if (!waiting.length) return;
    Promise.all(waiting.map(async v => {
      const ok = await isPublic(ytId(v));
      if (ok === true) { promote(v); return true; }
      return false;
    })).then(res => { if (res.some(Boolean)) render(); });
  };

  // Coming soon: private videos, shown but not playable. The section hides itself when empty.
  const soonCard = (v) => {
    const kind = v.kind === 'shorts' ? 'shorts' : 'long';
    return `<div class="v-card v-soon v-card-${kind}">
      <span class="v-pic v-pic-${kind}">${picture(v, kind)}<span class="v-soon-tag">Coming soon</span></span>
      <span class="v-title">${esc(v.title)}</span>
      ${v.scheduled ? `<time class="v-date" datetime="${esc(v.scheduled)}">Coming on ${date(v.scheduled)}</time>` : ''}
      ${PREVIEW ? snippet(v.tkey || ytId(v)) : snippetOff(v.tkey || ytId(v))}
    </div>`;
  };
  // soonest scheduled first; videos without a scheduled date follow
  const soonItems = () => (window.VIDEOS.soon || []).slice().sort((a, b) =>
    String(a.scheduled || '9999').localeCompare(String(b.scheduled || '9999')) || String(b.date).localeCompare(String(a.date)));
  // the Coming soon row on the videos page; it hides itself when empty
  const soon = (el) => {
    const items = soonItems();
    const section = el.closest('.v-section');
    if (!items.length) { if (section) section.hidden = true; return; }
    if (section) section.hidden = false;
    el.innerHTML = items.slice(0, ROW_MAX).map(soonCard).join('');
    el.dispatchEvent(new Event('scroll'));  // arrows re-check after a redraw
  };
  // the Coming soon page: every video that is not public yet
  const soonGrid = (el) => {
    const items = soonItems();
    el.innerHTML = items.length ? items.map(soonCard).join('') : '<p class="v-empty">Nothing coming soon right now.</p>';
  };

  // A full page of every video, in a grid
  const grid = (el, kind) => {
    const items = sorted(window.VIDEOS[kind] || []);
    el.innerHTML = items.length ? items.map(v => card(v, kind)).join('') : '<p class="v-empty">Nothing here yet.</p>';
  };

  // Arrow buttons that move a row by one screen
  const arrows = (rowEl, prev, next) => {
    const step = () => rowEl.clientWidth;
    const update = () => {
      prev.disabled = rowEl.scrollLeft < 4;
      next.disabled = rowEl.scrollLeft + rowEl.clientWidth > rowEl.scrollWidth - 4;
    };
    prev.addEventListener('click', () => rowEl.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => rowEl.scrollBy({ left: step(), behavior: 'smooth' }));
    rowEl.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  };

  return { row, grid, arrows, soon, soonGrid, watch };
})();
