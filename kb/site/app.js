/* 视频灵感库 · 纯静态，无依赖。数据来自 data.js（由 kb/build.py 生成） */
(() => {
const D = window.KB_DATA;
const V = Object.fromEntries(D.videos.map(v => [v.id, v]));
const VORDER = Object.fromEntries(D.videos.map((v, i) => [v.id, i]));
const OV_KEY = 'kb.overrides.v1';
let OV = {};
try { OV = JSON.parse(localStorage.getItem(OV_KEY) || '{}'); } catch { OV = {}; }

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const range = e => e.start === 0 && e.end >= V[e.video].duration ? '全片' : `${fmt(e.start)} – ${fmt(e.end)}`;
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const DIFF = ['', '易', '中', '难'];

/* ---------- 数据 ---------- */
const eff = e => {
  const o = OV[e.id];
  return o ? { ...e, ...o, _edited: true } : e;
};
let ENTRIES = D.entries.map(eff);
const hayCache = new Map();
const refresh = () => { ENTRIES = D.entries.map(eff); hayCache.clear(); };
const hay = e => {
  if (!hayCache.has(e.id)) {
    const v = V[e.video];
    hayCache.set(e.id, {
      title: e.title.toLowerCase(),
      tags: e.tags.join(' ').toLowerCase(),
      main: [e.summary, ...(e.learn || []), e.remotion].join(' ').toLowerCase(),
      rest: [e.onscreen, e.speech, v.title, v.tagline, v.style, v.author, range(e)].join(' ').toLowerCase(),
    });
  }
  return hayCache.get(e.id);
};

/* ---------- 状态 & hash ---------- */
const S = { view: 'entries', q: '', tags: [], vids: [], star: 0, sort: 'default', open: null };
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  S.view = p.get('v') || 'entries';
  S.q = p.get('q') || '';
  S.tags = (p.get('t') || '').split(',').filter(Boolean);
  S.vids = (p.get('vid') || '').split(',').filter(Boolean);
  S.star = +(p.get('s') || 0);
  S.sort = p.get('sort') || 'default';
  S.open = p.get('e') || null;
}
function writeHash(push = false) {
  const p = new URLSearchParams();
  if (S.view !== 'entries') p.set('v', S.view);
  if (S.q) p.set('q', S.q);
  if (S.tags.length) p.set('t', S.tags.join(','));
  if (S.vids.length) p.set('vid', S.vids.join(','));
  if (S.star) p.set('s', S.star);
  if (S.sort !== 'default') p.set('sort', S.sort);
  if (S.open) p.set('e', S.open);
  const h = p.toString() ? '#' + p.toString() : location.pathname + location.search;
  (push ? history.pushState : history.replaceState).call(history, null, '', h);
}

/* ---------- 搜索 / 过滤 ---------- */
const parseQ = q => {
  const parts = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return { text: parts.filter(t => !t.startsWith('#')), tag: parts.filter(t => t.startsWith('#') && t.length > 1).map(t => t.slice(1)) };
};
function score(e, pq) {
  const h = hay(e); let sc = 0;
  for (const t of pq.text) {
    if (h.title.includes(t)) sc += 10;
    else if (h.tags.includes(t)) sc += 6;
    else if (h.main.includes(t)) sc += 3;
    else if (h.rest.includes(t)) sc += 1;
    else return -1;
  }
  for (const t of pq.tag) if (!e.tags.some(x => x.toLowerCase().includes(t))) return -1;
  return sc + 1;
}
function filtered({ skipTags = false } = {}) {
  const pq = parseQ(S.q);
  let list = [];
  for (const e of ENTRIES) {
    if (S.vids.length && !S.vids.includes(e.video)) continue;
    if (S.star && e.star < S.star) continue;
    if (!skipTags && S.tags.some(t => !e.tags.includes(t))) continue;
    const sc = score(e, pq);
    if (sc < 0) continue;
    list.push({ e, sc });
  }
  const hasQ = pq.text.length || pq.tag.length;
  const by = {
    default: (a, b) => (hasQ ? b.sc - a.sc : 0) || b.e.star - a.e.star || VORDER[a.e.video] - VORDER[b.e.video] || a.e.start - b.e.start,
    star: (a, b) => b.e.star - a.e.star || VORDER[a.e.video] - VORDER[b.e.video] || a.e.start - b.e.start,
    video: (a, b) => VORDER[a.e.video] - VORDER[b.e.video] || a.e.start - b.e.start,
    easy: (a, b) => a.e.diff - b.e.diff || b.e.star - a.e.star,
  }[S.sort];
  return list.sort(by).map(x => x.e);
}
const terms = () => parseQ(S.q).text;
function hl(text, ts) {
  text = String(text ?? '');
  if (!ts.length) return esc(text);
  const re = new RegExp(ts.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
  let out = '', last = 0, m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
    last = m.index + m[0].length;
    if (!m[0].length) re.lastIndex++;
  }
  return out + esc(text.slice(last));
}

/* ---------- 左侧筛选 ---------- */
function renderFilters() {
  const base = filtered({ skipTags: true });
  const inBase = S.tags.length ? base.filter(e => S.tags.every(t => e.tags.includes(t))) : base;
  const cnt = {};
  for (const e of inBase) for (const t of e.tags) cnt[t] = (cnt[t] || 0) + 1;
  const vcnt = {};
  for (const e of ENTRIES) vcnt[e.video] = (vcnt[e.video] || 0) + 1;

  let h = `<div class="f-block"><h4>视频 ${S.vids.length ? '<button data-act="clear-vids">清除</button>' : ''}</h4>`;
  for (const v of D.videos) {
    h += `<div class="vrow ${S.vids.includes(v.id) ? 'on' : ''}" data-vid="${v.id}"><span class="dot"></span><span class="t">${esc(v.title)}</span><small>${vcnt[v.id] || 0}</small></div>`;
  }
  h += `</div><div class="f-block"><h4>排序</h4><div class="row-sel"><select id="sort">
    <option value="default">默认（相关度 / 值得借鉴）</option><option value="star">值得借鉴 ★ 高→低</option>
    <option value="video">按视频与时间</option><option value="easy">复现难度 易→难</option></select></div></div>`;
  h += `<div class="f-block"><h4>最低星级</h4><div class="chips">` +
    [0, 1, 2, 3].map(n => `<span class="chip ${S.star === n ? 'on' : ''}" data-star="${n}">${n ? '★'.repeat(n) + ' 以上' : '不限'}</span>`).join('') + `</div></div>`;
  for (const g of D.taxonomy) {
    h += `<details class="f-block" open><summary style="cursor:pointer;font-size:12px;color:var(--muted);letter-spacing:1px;margin-bottom:8px">${esc(g.group)}</summary><div class="chips">`;
    const items = g.tags.map(t => [t, cnt[t] || 0, vtotal(t)]).filter(x => x[2] > 0).sort((a, b) => (b[1] - a[1]) || (b[2] - a[2]));
    for (const [t, c] of items) {
      const on = S.tags.includes(t);
      h += `<span class="chip ${on ? 'on' : ''} ${!on && !c ? 'zero' : ''}" data-tag="${esc(t)}">${esc(t)} <small>${on ? inBase.length : c}</small></span>`;
    }
    h += `</div></details>`;
  }
  if (S.tags.length || S.vids.length || S.star || S.q) h += `<button data-act="clear-all" style="width:100%">清除全部筛选</button>`;
  $('#filters').innerHTML = h;
  $('#sort').value = S.sort;
}
const tagTotals = {};
const vtotal = t => (tagTotals[t] ??= ENTRIES.filter(e => e.tags.includes(t)).length);

/* ---------- 主区 ---------- */
function renderMain() {
  document.body.classList.toggle('no-aside', S.view !== 'entries');
  for (const b of document.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.view === S.view);
  if (S.view === 'insights') return renderInsights();
  if (S.view === 'videos') return renderVideos();
  renderFilters();
  const list = filtered();
  const ts = terms();
  const act = [
    ...S.vids.map(v => `<span class="chip" data-vid-x="${v}">${esc(V[v].title)}</span>`),
    ...S.tags.map(t => `<span class="chip" data-tag-x="${esc(t)}">${esc(t)}</span>`),
    ...(S.star ? [`<span class="chip" data-star-x="1">★${S.star}+</span>`] : []),
  ].join('');
  let h = `<div class="bar"><span class="count"><b>${list.length}</b> / ${ENTRIES.length} 条笔记</span><div class="active">${act}</div></div>`;
  if (!list.length) h += `<div class="empty">没有匹配的笔记。试试少选几个标签，或换个关键词。</div>`;
  else {
    h += '<div class="grid">';
    for (const e of list) {
      const hits = ts.length ? e.tags.filter(t => ts.some(x => t.toLowerCase().includes(x))) : [];
      const sel = e.tags.filter(t => S.tags.includes(t));
      const shown = [...new Set([...sel, ...hits, ...e.tags])].slice(0, 5);
      h += `<article class="card" data-id="${e.id}">
        <div class="cover"><img loading="lazy" src="${e.shotFiles[0].file}" alt="">
          <span class="vchip">${esc(V[e.video].title.replace(/[《》]/g, '').slice(0, 10))}</span>
          <span class="stars">${stars(e.star)}</span><span class="time">${range(e)}</span>
          ${e.shotFiles.length > 1 ? `<span class="dots">${e.shotFiles.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : ''}</div>
        <div class="body"><h3>${hl(e.title, ts)}</h3><p>${hl(e.summary, ts)}</p>
        <div class="tags">${shown.map(t => `<span class="tag ${sel.includes(t) || hits.includes(t) ? 'hit' : ''}">${esc(t)}</span>`).join('')}</div></div></article>`;
    }
    h += '</div>';
  }
  $('#main').innerHTML = h;
  $('#n-entries').textContent = list.length === ENTRIES.length ? ENTRIES.length : `${list.length}/${ENTRIES.length}`;
  bindCards();
}
function bindCards() {
  for (const c of document.querySelectorAll('.card')) {
    const e = ENTRIES.find(x => x.id === c.dataset.id);
    if (e.shotFiles.length < 2) continue;
    const img = $('img', c), dots = c.querySelectorAll('.dots i'); let i = 0, timer;
    c.addEventListener('mouseenter', () => { timer = setInterval(() => { i = (i + 1) % e.shotFiles.length; img.src = e.shotFiles[i].file; dots.forEach((d, k) => d.classList.toggle('on', k === i)); }, 800); });
    c.addEventListener('mouseleave', () => { clearInterval(timer); i = 0; img.src = e.shotFiles[0].file; dots.forEach((d, k) => d.classList.toggle('on', k === 0)); });
  }
}

function renderInsights() {
  const ts = terms();
  const list = D.insights.filter(i => !ts.length || ts.every(t => (i.title + i.body).toLowerCase().includes(t)));
  let h = `<div class="bar"><span class="count">从三条参考视频里总结出的 <b>${list.length}</b> 个可复用套路。点缩略图跳到对应画面。</span></div><div class="stack">`;
  for (const i of list) {
    h += `<section class="ins"><h3>${hl(i.title, ts)}</h3><p>${hl(i.body, ts)}</p><div class="refs">` +
      i.entries.map(id => { const e = ENTRIES.find(x => x.id === id); return e ? `<span class="ref" data-open="${id}" data-group="${i.id}"><img src="${e.shotFiles[0].file}" alt=""><span>${esc(e.title.length > 20 ? e.title.slice(0, 20) + '…' : e.title)}</span></span>` : ''; }).join('') + `</div></section>`;
  }
  $('#main').innerHTML = h + '</div>';
  $('#n-insights').textContent = D.insights.length;
}
function renderVideos() {
  // 按「视频类型」分组展示；每组附上对应 skill 和我们自己的同类作品
  const types = [...new Set(D.videos.map(v => v.category?.type || '未分类'))];
  const dims = (D.categoryDims || []).filter(x => x.key !== 'type');
  let h = `<div class="stack">`;
  for (const ty of types) {
    const vs = D.videos.filter(v => (v.category?.type || '未分类') === ty);
    const skill = vs[0].category?.skill;
    const own = (D.ownWorks || []).filter(w => w.type === ty);
    h += `<div class="bar" style="margin-top:10px"><span class="chip on" style="font-size:15px">${esc(ty)}</span>
      ${skill ? `<span class="count">对应 skill：<b>${esc(skill)}</b></span>` : ''}
      ${own.length ? `<span class="count">我们的同类作品：${own.map(w => esc(w.title)).join('、')}</span>` : ''}</div>`;
    for (const v of vs) {
      const es = ENTRIES.filter(e => e.video === v.id);
      const cover = es.find(e => e.id.endsWith('-19')) || es[0];
      const c = v.category || {};
      h += `<section class="vcard"><div><img src="${cover.shotFiles[0].file}" alt=""></div><div>
        <h3>${esc(v.title)}</h3><div style="color:var(--muted)">${esc(v.tagline)}</div>
        <dl>${dims.map(x => c[x.key] ? `<dt>${esc(x.name)}</dt><dd>${esc(c[x.key])}</dd>` : '').join('')}
        <dt>作者</dt><dd>${esc(v.author)}</dd><dt>规格</dt><dd>${v.resolution} · ${fmt(v.duration)}</dd>
        <dt>结构</dt><dd>${esc(v.structure)}</dd></dl>
        <div class="btns"><button data-act="filter-video" data-vid="${v.id}">查看 ${es.length} 条笔记 →</button>
        <a class="btn" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">打开原视频 ↗</a></div></div></section>`;
    }
  }
  $('#main').innerHTML = h + '</div>';
}

/* ---------- 弹窗 ---------- */
let modalList = [], modalIdx = -1, segHandler = null;
function openEntry(id, list) {
  modalList = list || filtered();
  if (!modalList.some(e => e.id === id)) modalList = ENTRIES;
  modalIdx = modalList.findIndex(e => e.id === id);
  S.open = id; writeHash(true);
  renderModal(false);
  $('#modal').hidden = false; document.body.style.overflow = 'hidden';
}
function closeModal() {
  $('#modal').hidden = true; document.body.style.overflow = '';
  const v = $('#m-body video'); if (v) v.pause();
  if (S.open) { S.open = null; writeHash(); }
}
function step(d) {
  if (modalIdx < 0) return;
  modalIdx = (modalIdx + d + modalList.length) % modalList.length;
  S.open = modalList[modalIdx].id; writeHash(); renderModal(false);
}
function renderModal(editing, shotIdx = 0, playing = false) {
  const e = modalList[modalIdx], v = V[e.video], ts = terms();
  const link = `${v.url}`;
  const media = `<div class="media"><div class="stage" id="stage"></div>
    <div class="thumbs">${e.shotFiles.map((s, i) => `<button data-shot="${i}" class="${i === shotIdx && !playing ? 'on' : ''}"><img src="${s.file}" alt=""><span>${fmt(s.t)}</span></button>`).join('')}</div>
    <div class="mediabtns"><button id="b-play">${playing ? '■ 回到截图' : '▶ 播放该片段（本地视频）'}</button>
    <a class="btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">原视频 ↗</a>
    <button id="b-copy">复制引用</button></div></div>`;
  const tagsHtml = e.tags.map(t => `<span class="chip" data-tag-jump="${esc(t)}">${esc(t)}</span>`).join('');
  let detail;
  if (!editing) {
    detail = `<div class="detail"><h2>${hl(e.title, ts)} ${e._edited ? '<span class="edited">已修改</span>' : ''}</h2>
      <div class="meta"><span class="badge">${range(e)}</span><a href="#" data-vid-jump="${v.id}" style="text-decoration:none">${esc(v.title)}</a>
      <span class="rate"><span>借鉴价值 <b>${stars(e.star)}</b></span><span>复现难度 <b>${DIFF[e.diff]}</b></span></span></div>
      <div class="sec"><h5>好在哪</h5><p>${hl(e.summary, ts)}</p></div>
      <div class="sec"><h5>可以学到</h5><ul>${(e.learn || []).map(x => `<li>${hl(x, ts)}</li>`).join('')}</ul></div>
      <div class="sec code"><h5>Remotion 复现思路（建议，未经验证）</h5><p>${hl(e.remotion, ts)}</p></div>
      ${e.onscreen ? `<div class="sec"><h5>画面文字（人工识读，可能有误）</h5><p class="quote">${hl(e.onscreen, ts)}</p></div>` : ''}
      ${e.speech ? `<div class="sec"><h5>口播（Whisper 转写，可能有误）</h5><p class="quote">${hl(e.speech, ts)}</p></div>` : ''}
      <div class="sec"><h5>标签</h5><div class="tags">${tagsHtml}</div></div>
      <div class="edit-actions"><button id="b-edit">✎ 编辑</button>${e._edited ? '<button id="b-reset">恢复原文</button>' : ''}</div></div>`;
  } else {
    detail = `<div class="detail form"><h2>编辑：${esc(e.title)}</h2>
      <label>好在哪</label><textarea id="f-summary">${esc(e.summary)}</textarea>
      <label>可以学到（每行一条）</label><textarea id="f-learn">${esc((e.learn || []).join('\n'))}</textarea>
      <label>Remotion 复现思路</label><textarea id="f-remotion">${esc(e.remotion)}</textarea>
      <label>借鉴价值（1–3）/ 复现难度（1 易–3 难）</label>
      <div class="row-sel"><select id="f-star">${[1, 2, 3].map(n => `<option ${n === e.star ? 'selected' : ''} value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>
      <select id="f-diff">${[1, 2, 3].map(n => `<option ${n === e.diff ? 'selected' : ''} value="${n}">难度：${DIFF[n]}</option>`).join('')}</select></div>
      <label>标签（点击切换）</label><div class="chips" id="f-tags">${D.taxonomy.flatMap(g => g.tags).map(t => `<span class="chip ${e.tags.includes(t) ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</div>
      <div class="edit-actions"><button id="b-save" style="border-color:var(--gold)">保存</button><button id="b-cancel">取消</button></div>
      <p style="color:var(--muted);font-size:12px">修改只保存在本浏览器里（localStorage），可用右上角「导出」备份。</p></div>`;
  }
  $('#m-body').innerHTML = media + detail;
  showStage(e, shotIdx, playing);
}
function showStage(e, shotIdx, playing) {
  const st = $('#stage'), v = V[e.video];
  if (playing) {
    st.innerHTML = `<video controls autoplay muted playsinline src="${esc(v.file)}#t=${e.start},${e.end}"></video>`;
    const vid = $('video', st);
    vid.addEventListener('timeupdate', () => { if (vid.currentTime >= e.end - 0.05) vid.currentTime = e.start; });
    vid.addEventListener('error', () => { st.innerHTML = `<div class="empty" style="padding:40px 20px">找不到本地视频。<br>请直接双击 kb/site/index.html 打开，或在 kb/ 目录起静态服务后访问 /site/。</div>`; });
  } else {
    st.innerHTML = `<img src="${e.shotFiles[shotIdx].file}" alt="">`;
  }
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 1800); }

/* ---------- 事件 ---------- */
function setView(v) { S.view = v; S.open = null; writeHash(true); renderMain(); window.scrollTo(0, 0); }
function rerender() { writeHash(); renderMain(); }
function toggle(arr, x) { const i = arr.indexOf(x); i < 0 ? arr.push(x) : arr.splice(i, 1); }

document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-view],[data-tag],[data-vid],[data-star],[data-act],[data-open],[data-id],[data-tag-x],[data-vid-x],[data-star-x],[data-tag-jump],[data-vid-jump],[data-shot],#b-play,#b-copy,#b-edit,#b-reset,#b-save,#b-cancel,#f-tags .chip');
  if (!t) return;
  if (t.dataset.view) return setView(t.dataset.view);
  if (t.matches('#f-tags .chip')) return t.classList.toggle('on');
  if (t.dataset.tag != null && !t.closest('.modal')) { toggle(S.tags, t.dataset.tag); return rerender(); }
  if (t.dataset.vid && t.classList.contains('vrow')) { toggle(S.vids, t.dataset.vid); return rerender(); }
  if (t.dataset.star != null && t.classList.contains('chip')) { S.star = +t.dataset.star; return rerender(); }
  if (t.dataset.tagX != null) { toggle(S.tags, t.dataset.tagX); return rerender(); }
  if (t.dataset.vidX) { toggle(S.vids, t.dataset.vidX); return rerender(); }
  if (t.dataset.starX) { S.star = 0; return rerender(); }
  if (t.dataset.act === 'clear-all') { Object.assign(S, { q: '', tags: [], vids: [], star: 0 }); $('#q').value = ''; return rerender(); }
  if (t.dataset.act === 'clear-vids') { S.vids = []; return rerender(); }
  if (t.dataset.act === 'filter-video') { S.view = 'entries'; S.vids = [t.dataset.vid]; S.tags = []; S.q = ''; $('#q').value = ''; writeHash(true); return renderMain(); }
  if (t.dataset.open) { const g = D.insights.find(i => i.id === t.dataset.group); return openEntry(t.dataset.open, g ? g.entries.map(id => ENTRIES.find(e => e.id === id)).filter(Boolean) : ENTRIES); }
  if (t.dataset.id && t.classList.contains('card')) return openEntry(t.dataset.id);
  if (t.dataset.tagJump) { closeModal(); S.view = 'entries'; S.tags = [t.dataset.tagJump]; writeHash(true); return renderMain(); }
  if (t.dataset.vidJump) { ev.preventDefault(); closeModal(); S.view = 'entries'; S.vids = [t.dataset.vidJump]; S.tags = []; writeHash(true); return renderMain(); }
  const e = modalList[modalIdx];
  if (t.dataset.shot != null) { const i = +t.dataset.shot; return renderModal(false, i, false); }
  if (t.id === 'b-play') { const playing = !!$('#stage video'); return renderModal(false, 0, !playing); }
  if (t.id === 'b-copy') { const txt = `${V[e.video].title} ${fmt(e.start)}–${fmt(e.end)}｜${e.title}\n${V[e.video].url}`; navigator.clipboard?.writeText(txt); return toast('已复制引用'); }
  if (t.id === 'b-edit') return renderModal(true);
  if (t.id === 'b-cancel') return renderModal(false);
  if (t.id === 'b-reset') { delete OV[e.id]; localStorage.setItem(OV_KEY, JSON.stringify(OV)); refresh(); modalList = modalList.map(x => ENTRIES.find(y => y.id === x.id)); renderModal(false); renderMain(); return toast('已恢复'); }
  if (t.id === 'b-save') {
    const tags = [...document.querySelectorAll('#f-tags .chip.on')].map(c => c.dataset.t);
    if (!tags.length) return toast('至少选一个标签');
    OV[e.id] = { summary: $('#f-summary').value.trim(), learn: $('#f-learn').value.split('\n').map(s => s.trim()).filter(Boolean), remotion: $('#f-remotion').value.trim(), star: +$('#f-star').value, diff: +$('#f-diff').value, tags };
    localStorage.setItem(OV_KEY, JSON.stringify(OV)); refresh(); modalList = modalList.map(x => ENTRIES.find(y => y.id === x.id));
    renderModal(false); renderMain(); return toast('已保存');
  }
});
$('#modal').addEventListener('click', ev => { if (ev.target.id === 'modal') closeModal(); });
$('#m-close').onclick = closeModal; $('#m-prev').onclick = () => step(-1); $('#m-next').onclick = () => step(1);
document.addEventListener('change', ev => { if (ev.target.id === 'sort') { S.sort = ev.target.value; rerender(); } });
$('#q').addEventListener('input', ev => { S.q = ev.target.value; if (S.view !== 'entries' && S.view !== 'insights') S.view = 'entries'; rerender(); });
document.addEventListener('keydown', ev => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (ev.key === '/' && !typing) { ev.preventDefault(); $('#q').focus(); $('#q').select(); }
  else if (ev.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (typing) document.activeElement.blur(); }
  else if (!$('#modal').hidden && !typing) { if (ev.key === 'ArrowLeft') step(-1); if (ev.key === 'ArrowRight') step(1); }
});
$('#btn-export').onclick = () => {
  const blob = new Blob([JSON.stringify({ app: 'video-kb', version: 1, exportedAt: new Date().toISOString(), overrides: OV }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kb-edits.json'; a.click(); toast(`已导出 ${Object.keys(OV).length} 条修改`);
};
$('#file-import').addEventListener('change', async ev => {
  const f = ev.target.files[0]; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); const o = j.overrides || {};
    const ids = new Set(D.entries.map(e => e.id)); let n = 0;
    for (const [k, v] of Object.entries(o)) if (ids.has(k) && typeof v === 'object') { OV[k] = v; n++; }
    localStorage.setItem(OV_KEY, JSON.stringify(OV)); refresh(); renderMain(); toast(`已导入 ${n} 条修改`);
  } catch { toast('文件格式不对'); }
  ev.target.value = '';
});
window.addEventListener('popstate', () => { readHash(); $('#q').value = S.q; syncModalFromHash(); renderMain(); });
function syncModalFromHash() {
  if (S.open && ENTRIES.some(e => e.id === S.open)) { modalList = filtered(); if (!modalList.some(e => e.id === S.open)) modalList = ENTRIES; modalIdx = modalList.findIndex(e => e.id === S.open); renderModal(false); $('#modal').hidden = false; document.body.style.overflow = 'hidden'; }
  else if (!$('#modal').hidden) { $('#modal').hidden = true; document.body.style.overflow = ''; }
}

/* ---------- 启动 ---------- */
readHash();
$('#q').value = S.q;
$('#built').textContent = `更新于 ${D.built}`;
$('#n-insights').textContent = D.insights.length;
$('#n-videos').textContent = D.videos.length;
$('#n-entries').textContent = ENTRIES.length;
renderMain();
syncModalFromHash();
})();
