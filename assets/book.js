/* 读书笔记模板：读取 book.json，生成页头、章节标签、阅读计划、时间线，并载入各章节片段。
   每本书的页面只需要 books/<slug>/index.html（壳）+ book.json + 各章节 .html 片段。 */
(async function () {
  const root = document.getElementById('app');
  const base = location.pathname.replace(/[^/]*$/, '');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let book;
  try { book = await (await fetch(base + 'book.json', { cache: 'no-cache' })).json() }
  catch (e) { root.innerHTML = '<p class="band">这本书的数据没有载入，请刷新重试。</p>'; return }
  document.title = book.title + ' · 读书笔记';

  /* 页头与标签 */
  const ready = c => c.type || c.file;
  root.innerHTML = `<header class="band hero"><div class="wrap">
     <p class="back"><a href="/">← 书架</a></p>
     <h1>${esc(book.title)} · 读书笔记</h1>
     <p class="meta">${esc(book.author)} 著 · ${esc(book.publisher)} · ${esc(book.published)}</p>
     <div class="tabs" role="tablist" aria-label="选择章节">${book.chapters.map(c => `<button role="tab" data-id="${esc(c.id)}" aria-selected="false" ${ready(c) ? '' : 'disabled'}>${esc(c.no)}<small>${ready(c) ? esc(c.name) : '未读'}</small></button>`).join('')}</div>
   </div></header>
   <main class="band"><div class="wrap" id="body"></div></main>`;
  const body = document.getElementById('body');
  const sections = {}, widgets = {};
  for (const c of book.chapters.filter(ready)) {
    const s = document.createElement('section'); s.dataset.ch = c.id; s.hidden = true; body.appendChild(s); sections[c.id] = s;
  }
  const foot = document.createElement('p'); foot.className = 'foot'; foot.textContent = book.footer || ''; body.appendChild(foot);

  /* ---------- 阅读计划 ---------- */
  function renderPlan(s) {
    const P = book.plan, plan = P.items;
    const chs = book.chapters.filter(c => c.plan);
    const col = { '前言': P.prefaceColor || '#a8a29b' }; chs.forEach(c => col[c.plan] = c.color);
    const link = {}; chs.filter(c => c.file).forEach(c => link[c.plan] = c.id);
    const pad = n => String(n).padStart(2, '0'), key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) };
    const T = key(new Date());
    const chip = p => { if (p[1] == 'read') { const id = link[p[2]]; return id ? `<a class="chip" href="#${id}" style="background:${col[p[2]]}">${esc(p[3] || p[2])}</a>` : `<span class="chip" style="background:${col[p[2]] || '#ccc'}">${esc(p[3] || p[2])}</span>` } return `<span class="chip ${p[1] == 'voice' ? 'v' : 't'}" title="${esc(p[2])}">${p[1] == 'voice' ? '🎧 语音讲解' : '讨论'}</span>` };
    const order = [...new Set(plan.filter(p => p[1] == 'read').map(p => p[2]))];
    const days = c => plan.filter(p => p[1] == 'read' && p[2] == c).map(p => p[0]);
    const first = plan[0][0], last = plan[plan.length - 1][0];
    const tk = T < first ? first : T > last ? last : T;
    const todays = plan.filter(p => p[0] == tk), nextTalk = plan.find(p => p[1] == 'talk' && p[0] >= T);
    const lbl = T < first ? '计划还没开始，第一天' : T > last ? '计划已结束，最后一天' : '今天 · ' + (parse(T).getMonth() + 1) + ' 月 ' + parse(T).getDate() + ' 日';
    const s0 = parse(first); s0.setDate(s0.getDate() - ((s0.getDay() + 6) % 7));
    const e0 = parse(last); e0.setDate(e0.getDate() + (6 - (e0.getDay() + 6) % 7));
    let cal = '<div class="hd">' + ['一', '二', '三', '四', '五', '六', '日'].map(d => `<div>周${d}</div>`).join('') + '</div>', row = '';
    for (let d = new Date(s0), i = 0; d <= e0; d.setDate(d.getDate() + 1), i++) {
      const k = key(d), items = plan.filter(p => p[0] == k), out = k < first || k > last;
      row += `<div class="day ${out ? 'out' : ''} ${!out && k < T ? 'past' : ''} ${k == T ? 'now' : ''}"><span class="dn">${d.getMonth() + 1}/${d.getDate()}${k == T ? '<em>今天</em>' : ''}</span>${items.map(chip).join('')}</div>`;
      if (i % 7 == 6) { cal += `<div class="wk">${row}</div>`; row = '' }
    }
    s.innerHTML = `<div class="head"><h2>阅读计划</h2><span>${esc(P.label)} · ${esc(P.range)}</span></div>
     <div class="pl-top"><div>
       <div class="strip">${order.map(c => { const d = days(c), end = d[d.length - 1]; return `<div class="${end < T ? 'past' : ''}" style="flex:${d.length};background:${col[c] || '#ccc'}" title="${esc(c)} ${d[0].slice(5)}—${end.slice(5)}"><span>${esc(c)}</span><small>${d.length} 天</small></div>` }).join('')}</div>
       <div class="lg2"><span>色块宽度 = 计划天数，变淡 = 计划日期已过</span><span><i style="border:1px solid var(--line)"></i>语音讲解</span><span><i style="background:#b7c3cc"></i>${esc(P.talkName)}</span></div>
     </div>
     <div class="today"><span class="lb">${lbl}</span><h4>${esc(todays.filter(p => p[1] == 'read').map(p => p[2]).join('、') || '没有阅读安排')}</h4><ul>${todays.filter(p => p[1] != 'read').map(p => `<li><b>今天</b>${esc(p[2])}</li>`).join('')}${nextTalk && nextTalk[0] != tk ? `<li><b>${parse(nextTalk[0]).getMonth() + 1}/${parse(nextTalk[0]).getDate()}</b>${esc(nextTalk[2])}</li>` : ''}</ul></div></div>
     <div class="facts" style="margin-top:14px">${[[order.length + ' 段', '阅读内容'], [new Set(plan.filter(p => p[1] == 'read').map(p => p[0])).size + ' 天', '计划阅读日'], [plan.filter(p => p[1] == 'voice').length + ' 次', P.voiceName], [plan.filter(p => p[1] == 'talk').length + ' 次', P.talkName]].map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div>
     <div class="cal">${cal}</div>
     <p class="src" style="margin-top:10px">${esc(P.note || '')} 点有笔记的章节色块，可以跳到对应章节。</p>`;
  }

  /* ---------- 人物与时间：一份 persons 数据，两种看法（按时间 / 按人物） ---------- */
  function renderPersons(s) {
    const TL = book.timeline, P = book.persons || [], CA = book.camps || {};
    const chs = book.chapters.filter(c => c.file && P.some(p => p.ch[0] == c.id));
    const col = {}; book.chapters.forEach(c => col[c.id] = c.color);
    const Y0 = TL.from, Y1 = TL.to, pc = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2) + '%', spanW = (a, b) => `left:${pc(a)};width:calc(${pc(b)} - ${pc(a)})`;
    const yr = p => p.a ? `${p.a}—${p.b}` : '';
    const camps = p => (p.camp || []).filter(k => k != 'other').map(k => `<span class="camp">${esc(CA[k] || k)}</span>`).join('');
    const card = p => `<article class="pp" id="pp-${esc(p.n)}"><div class="pp-h"><h4>${esc(p.n)}</h4><span class="tag">${esc(p.t)}</span></div>
      <span class="yr">${yr(p)}${p.ch.length > 1 ? ' · 出现在' + p.ch.map(id => esc(book.chapters.find(c => c.id == id).no)).join('、') : ''}</span>${camps(p) ? `<div class="camps">${camps(p)}</div>` : ''}
      <ul>${p.d.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${p.e && p.e.length ? `<div class="rows pp-e">${p.e.map(e => `<div><b>${e[0]}</b><p>${esc(e[1])}</p></div>`).join('')}</div>` : ''}
      ${p.rel ? `<p class="pp-r"><em>关系：</em>${esc(p.rel)}</p>` : ''}</article>`;
    let view = 'time', sel = TL.selected;
    s.innerHTML = `<div class="head"><h2>导读 · 人物与时间</h2><span>${P.length} 人 · 随阅读进度增加</span></div>
     <p class="q">${esc(TL.intro)}</p>
     <div class="seg" role="tablist" aria-label="切换看法"><button data-v="time" aria-selected="true">按时间</button><button data-v="list" aria-selected="false">按人物</button>${book.academies ? '<button data-v="map" aria-selected="false">学术版图</button>' : ''}</div>
     <div class="v-time"><div class="lg"></div><div class="tlw"><div class="tlrows"></div><div class="ax"></div></div><div class="det"></div></div>
     <div class="v-map" hidden></div>
     <div class="v-list" hidden><div class="pp-tools"><input type="search" placeholder="搜人名或关键词，比如：欧拉、微积分、彼得堡" aria-label="搜索人物"><span class="pp-n"></span></div><div class="pp-body"></div></div>`;
    s.querySelector('.lg').innerHTML = chs.map(c => `<span><i style="background:${c.color}"></i>${esc(c.no)} · ${esc(c.name)}</span>`).join('') + '<span><i style="background:color-mix(in srgb,#c4a46a 25%,transparent)"></i>本章所写年代</span><span>圆点：关键事件，点一行看详情</span>';
    s.querySelector('.ax').innerHTML = TL.ticks.map(y => `<span style="left:${pc(y)}">${y}</span>`).join('');
    const drawTime = () => {
      s.querySelector('.tlrows').innerHTML = chs.map(c => `<div class="grp">${esc(c.no)} · ${esc(c.name)}${c.years ? `（${c.years[0]}—${c.years[1]}）` : ''}</div>` + P.filter(p => p.ch[0] == c.id && p.a).sort((x, y) => x.a - y.a).map(p => `<button class="pr" data-n="${esc(p.n)}" aria-pressed="${p.n == sel}"><span class="nm">${esc(p.n)}<small>${yr(p)}</small></span><span class="tr">${c.years ? `<span class="zone" style="${spanW(...c.years)}"></span>` : ''}<span class="br" style="${spanW(p.a, p.b)};background:${c.color}"></span>${(p.e || []).map(e => `<span class="ev" style="left:${pc(e[0])};border-color:${c.color}" title="${e[0]} ${esc(e[1])}"></span>`).join('')}</span></button>`).join('')).join('');
      const p = P.find(x => x.n == sel) || P[0];
      s.querySelector('.det').innerHTML = card(p);
    };
    const q = s.querySelector('.v-list input'), cnt = s.querySelector('.pp-n'), body = s.querySelector('.pp-body');
    const drawList = () => {
      const k = q.value.trim().toLowerCase();
      const hit = p => !k || [p.n, p.t, p.rel, yr(p), ...p.d, ...(p.e || []).map(e => e[1]), ...(p.camp || []).map(c => CA[c] || '')].join(' ').toLowerCase().includes(k);
      let n = 0;
      body.innerHTML = chs.map(c => { const list = P.filter(p => p.ch[0] == c.id && hit(p)); n += list.length; return list.length ? `<h3 class="sub">${esc(c.no)} · ${esc(c.name)}</h3><div class="pp-grid">${list.map(card).join('')}</div>` : '' }).join('') || '<p class="src" style="margin-top:20px">没有找到，换个关键词试试。</p>';
      cnt.textContent = k ? `找到 ${n} 人` : '';
    };
    s.querySelector('.tlrows').addEventListener('click', e => { const b = e.target.closest('.pr'); if (b) { sel = b.dataset.n; drawTime(); s.querySelector('.det').scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } });
    s.querySelector('.seg').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; view = b.dataset.v;
      s.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-selected', x == b));
      s.querySelector('.v-time').hidden = view != 'time'; s.querySelector('.v-list').hidden = view != 'list'; s.querySelector('.v-map').hidden = view != 'map';
      if (view == 'list') drawList();
      if (view == 'map' && !s.querySelector('.v-map').firstChild && window.WIDGETS && WIDGETS['scholar-map']) WIDGETS['scholar-map'](s.querySelector('.v-map'), book);
    });
    q.addEventListener('input', drawList);
    drawTime();
  }

  /* ---------- 章节片段 ---------- */
  async function renderChapter(c, s) {
    try { s.innerHTML = await (await fetch(base + c.file, { cache: 'no-cache' })).text() }
    catch (e) { s.innerHTML = '<p>这一章没有载入，请刷新重试。</p>'; return }
    s.querySelectorAll('[data-widget]').forEach(el => {
      const fn = window.WIDGETS && WIDGETS[el.dataset.widget];
      if (fn) { const w = fn(el, book); if (w && w.show) (widgets[c.id] = widgets[c.id] || []).push(w) }
    });
  }

  /* ---------- 知识树 ---------- */
  function renderTree(s) {
    const T = book.tree || { nodes: [] };
    s.innerHTML = `<div class="head"><h2>导读 · 知识树</h2><span>${T.nodes.length} 个理论 · 随阅读进度增加</span></div><p class="q">${esc(T.intro || '')}</p><div class="ktw"></div>`;
    if (window.WIDGETS && WIDGETS.knowtree) WIDGETS.knowtree(s.querySelector('.ktw'), book);
  }

  const loaded = {};
  async function ensure(id) {
    if (loaded[id]) return; loaded[id] = true;
    const c = book.chapters.find(x => x.id == id), s = sections[id];
    if (c.type == 'plan') renderPlan(s); else if (c.type == 'persons') renderPersons(s); else if (c.type == 'tree') renderTree(s); else await renderChapter(c, s);
  }
  const tabs = root.querySelector('.tabs');
  const storeKey = 'read:' + book.slug + ':tab';
  async function show(id) {
    if (id == 'people' && sections.tl) id = 'tl';
    if (!sections[id]) id = book.chapters.find(ready).id;
    await ensure(id);
    for (const k in sections) sections[k].hidden = k != id;
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.id == id));
    for (const k in widgets) widgets[k].forEach(w => w.show(k == id));
    if (location.hash != '#' + id) history.replaceState(null, '', '#' + id);
    try { localStorage.setItem(storeKey, id) } catch (e) { }
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { show(b.dataset.id); window.scrollTo({ top: 0 }) } });
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  let start = location.hash.slice(1);
  if (!start) { try { start = localStorage.getItem(storeKey) || '' } catch (e) { } }
  show(start);
})();
