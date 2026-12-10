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

  /* ---------- 科学家时间线 ---------- */
  function renderTimeline(s) {
    const TL = book.timeline, chs = book.chapters.filter(c => c.years && c.file);
    const Y0 = TL.from, Y1 = TL.to, pc = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2) + '%', spanW = (a, b) => `left:${pc(a)};width:calc(${pc(b)} - ${pc(a)})`;
    let sel = TL.selected;
    s.innerHTML = `<div class="head"><h2>导读 · 科学家时间线</h2><span>按真实年份排列，随阅读进度增加</span></div>
     <p class="q">${esc(TL.intro)}</p><div class="lg"></div>
     <div class="tlw"><div class="tlrows"></div><div class="ax"></div><div class="det"></div></div>`;
    s.querySelector('.lg').innerHTML = chs.map(c => `<span><i style="background:${c.color}"></i>${esc(c.no)} · ${esc(c.name)}</span>`).join('') + '<span><i style="background:color-mix(in srgb,#c4a46a 25%,transparent)"></i>本章所写年代</span><span>圆点：关键事件，点一行看详情</span>';
    s.querySelector('.ax').innerHTML = TL.ticks.map(y => `<span style="left:${pc(y)}">${y}</span>`).join('');
    const draw = () => {
      s.querySelector('.tlrows').innerHTML = chs.map(c => `<div class="grp">${esc(c.no)} · ${esc(c.name)}（${c.years[0]}—${c.years[1]}）</div>` + TL.people.filter(p => p.ch == c.id).map(p => `<button class="pr" data-n="${esc(p.n)}" aria-pressed="${p.n == sel}"><span class="nm">${esc(p.n)}<small>${p.a}—${p.b}</small></span><span class="tr"><span class="zone" style="${spanW(...c.years)}"></span><span class="br" style="${spanW(p.a, p.b)};background:${c.color}"></span>${p.e.map(e => `<span class="ev" style="left:${pc(e[0])};border-color:${c.color}" title="${e[0]} ${esc(e[1])}"></span>`).join('')}</span></button>`).join('')).join('');
      const p = TL.people.find(x => x.n == sel) || TL.people[0];
      s.querySelector('.det').innerHTML = `<div><h4>${esc(p.n)}</h4><span class="yr">${p.a}—${p.b} · ${esc(p.r)}</span></div><div class="rows">${p.e.map(e => `<div><b>${e[0]}</b><p>${esc(e[1])}</p></div>`).join('')}</div>`;
    };
    s.querySelector('.tlrows').addEventListener('click', e => { const b = e.target.closest('.pr'); if (b) { sel = b.dataset.n; draw() } });
    draw();
  }

  /* ---------- 人物索引 ---------- */
  function renderPeople(s) {
    const ppl = book.people || [], chs = book.chapters.filter(c => c.file);
    s.innerHTML = `<div class="head"><h2>人物索引</h2><span>${ppl.length} 人 · 按章节排列，随阅读增加</span></div>
     <p class="q">忘了某个人做过什么，就到这里搜。每张卡片：一句定位、主要贡献、和谁有关。</p>
     <div class="pp-tools"><input type="search" id="pp-q" placeholder="搜人名或关键词，比如：笛卡儿、微积分、望远镜" aria-label="搜索人物"><span class="pp-n"></span></div>
     <div class="pp-body"></div>`;
    const body = s.querySelector('.pp-body'), q = s.querySelector('#pp-q'), cnt = s.querySelector('.pp-n');
    const card = p => `<article class="pp"><div class="pp-h"><h4>${esc(p.n)}</h4><span class="tag">${esc(p.t)}</span></div><span class="yr">${esc(p.y)}</span><ul>${p.d.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${p.r ? `<p class="pp-r"><em>关系：</em>${esc(p.r)}</p>` : ''}</article>`;
    const draw = () => {
      const k = q.value.trim().toLowerCase();
      const hit = p => !k || [p.n, p.t, p.y, p.r, ...p.d].join(' ').toLowerCase().includes(k);
      let n = 0;
      body.innerHTML = chs.map(c => { const list = ppl.filter(p => p.ch == c.id && hit(p)); n += list.length; return list.length ? `<h3 class="sub">${esc(c.no)} · ${esc(c.name)}</h3><div class="pp-grid">${list.map(card).join('')}</div>` : '' }).join('') || '<p class="src" style="margin-top:20px">没有找到，换个关键词试试。</p>';
      cnt.textContent = k ? `找到 ${n} 人` : '';
    };
    q.addEventListener('input', draw);
    draw();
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

  const loaded = {};
  async function ensure(id) {
    if (loaded[id]) return; loaded[id] = true;
    const c = book.chapters.find(x => x.id == id), s = sections[id];
    if (c.type == 'plan') renderPlan(s); else if (c.type == 'timeline') renderTimeline(s); else if (c.type == 'people') renderPeople(s); else await renderChapter(c, s);
  }
  const tabs = root.querySelector('.tabs');
  const storeKey = 'read:' + book.slug + ':tab';
  async function show(id) {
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
