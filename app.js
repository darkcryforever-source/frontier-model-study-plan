(() => {
  'use strict';
  const KEY = 'frontier-study-plan';
  const DAY = 864e5;
  const $ = (id) => document.getElementById(id);

  // ---------- Saved state ----------
  // done: {taskId: true}, hours/notes: {weekId}, models/upgrades: {id: {field: text}}, fields: {name: true}
  const blank = () => ({ version: 1, start: PLAN.defaultStart, short: false, done: {}, hours: {}, notes: {}, models: {}, upgrades: {}, fields: {} });
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

  // Keeps only what this page understands, so an edited or damaged backup can't break it.
  function clean(raw) {
    const s = blank();
    if (!isObject(raw)) return s;
    if (isDate(raw.start)) s.start = raw.start;
    s.short = raw.short === true;
    for (const k of ['done', 'fields']) {
      if (isObject(raw[k])) for (const [id, v] of Object.entries(raw[k])) if (v === true) s[k][id] = true;
    }
    if (isObject(raw.hours)) for (const [id, v] of Object.entries(raw.hours)) if (Number.isFinite(v) && v >= 0) s.hours[id] = v;
    if (isObject(raw.notes)) for (const [id, v] of Object.entries(raw.notes)) if (typeof v === 'string') s.notes[id] = v;
    for (const k of ['models', 'upgrades']) {
      if (isObject(raw[k])) for (const [id, entry] of Object.entries(raw[k])) {
        if (isObject(entry)) s[k][id] = Object.fromEntries(Object.entries(entry).filter(([, v]) => typeof v === 'string'));
      }
    }
    return s;
  }

  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return blank(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); $('storage-alert').hidden = true; }
    catch { $('storage-alert').hidden = false; }
  }
  let state = load();

  // ---------- Helpers ----------
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'html') node.innerHTML = v; // only ever plan.js content, never saved text
      else if (k in node && k !== 'list') node[k] = v;
      else node.setAttribute(k, v);
    }
    node.append(...children.filter((c) => c != null));
    return node;
  }
  const parseDay = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const today = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const format = (ms, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...opts }).format(ms);
  const shortDate = (ms) => format(ms, { day: 'numeric', month: 'short' });
  const longDate = (ms) => format(ms, { day: 'numeric', month: 'short', year: 'numeric' });
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const trim = (n, digits = 1) => String(Number(n.toFixed(digits)));

  // ---------- Plan, with the short version applied ----------
  const visible = (week) => !(state.short && week.long);
  const phases = () => PLAN.phases.map((p) => ({ ...p, weeks: p.weeks.filter(visible) }));
  const weeks = () => phases().flatMap((p) => p.weeks);
  const tasksOf = (w) => [...w.study, ...w.build, ...(w.proof || [])];
  const number = (weekId) => weeks().findIndex((w) => w.id === weekId) + 1;
  const hasWeek = (item) => number(item.week) > 0;
  const count = (tasks) => tasks.filter(([id]) => state.done[id]).length;
  const complete = (tasks) => count(tasks) === tasks.length;

  // Weeks and gates in the order they must be done.
  const steps = () => phases().flatMap((p, i) => [
    ...p.weeks.map((w) => ({ anchor: w.id, tasks: tasksOf(w), week: true, label: `week ${number(w.id)}` })),
    { anchor: `gate-${p.id}`, tasks: p.gate, week: false, label: `the Phase ${i + 1} gate` },
  ]);

  // ---------- Building the page ----------
  function task([id, html]) {
    const box = el('input', { type: 'checkbox', id: `t-${id}`, checked: !!state.done[id] });
    box.addEventListener('change', () => {
      if (box.checked) state.done[id] = true; else delete state.done[id];
      save(); refresh();
    });
    return el('div', { className: 'task' }, box, el('label', { htmlFor: box.id, html }));
  }

  function textInput(labelText, value, onInput, props = {}) {
    const { multiline, ...rest } = props;
    const input = el(multiline ? 'textarea' : 'input', { value: value ?? '', ...rest });
    input.addEventListener('input', () => { onInput(input.value, input); save(); refresh(); });
    return el('label', { className: 'input' }, labelText, input);
  }

  function weekNode(w) {
    const section = (title, list) => (list && list.length ? [el('h3', { textContent: title }), ...list.map(task)] : []);
    return el('details', { className: 'week', id: w.id },
      el('summary', {},
        el('span', { className: 'num', textContent: number(w.id) }),
        el('span', { className: 'name', textContent: w.title }),
        el('span', { className: 'meta' })),
      el('div', { className: 'body' },
        ...section('Study', w.study), ...section('Build', w.build), ...section('Proof', w.proof),
        el('div', { className: 'log' },
          textInput('Hours spent', state.hours[w.id], (v) => {
            const n = Number(v);
            if (v === '' || !Number.isFinite(n) || n < 0) delete state.hours[w.id]; else state.hours[w.id] = n;
          }, { type: 'number', min: '0', step: '0.5', inputMode: 'decimal' }),
          textInput('Notes', state.notes[w.id], (v) => { if (v) state.notes[w.id] = v; else delete state.notes[w.id]; }, { multiline: true, rows: 3 }))));
  }

  function setEntry(group, id, key, value) {
    const entry = state[group][id] || (state[group][id] = {});
    if (value) entry[key] = value; else delete entry[key];
    if (!Object.keys(entry).length) delete state[group][id];
  }

  function modelNode(m) {
    const saved = state.models[m.id] || {};
    const input = (label, key, props) => textInput(label, saved[key], (v) => setEntry('models', m.id, key, v), props);
    const num = { type: 'number', min: '0', step: 'any', inputMode: 'decimal' };
    return el('div', { className: 'entry', id: `model-${m.id}` },
      el('header', {}, el('h3', { textContent: m.name }), el('span', { textContent: m.when || `Week ${number(m.week)}` })),
      m.custom ? el('div', { className: 'row' },
        input('Model name', 'name', { type: 'text' }),
        input('Published total', 'pubTotal', num),
        input('Published active', 'pubActive', num)) : null,
      el('div', { className: 'row' },
        input('Total (billions)', 'total', num),
        m.active === null ? null : input('Active (billions)', 'active', num),
        input('KB per token', 'grow', num),
        input('Fixed (MB)', 'fixed', num),
        input('Precision', 'dtype', { type: 'text', placeholder: 'e.g. BF16' })),
      el('p', { className: 'result' }));
  }

  function upgradeNode(u) {
    const saved = state.upgrades[u.id] || {};
    const area = (label, key) => textInput(label, saved[key], (v) => setEntry('upgrades', u.id, key, v), { multiline: true, rows: 3 });
    return el('div', { className: 'entry', id: `upgrade-${u.id}` },
      el('header', {}, el('h3', { textContent: u.name }), el('span', { textContent: `Week ${number(u.week)}` })),
      el('div', { className: 'row wide' }, area('Memory formula', 'memory'), area('Compute cost', 'compute'), area('What gets worse', 'worse')));
  }

  function fieldGroup(g) {
    return el('div', { className: 'fields' },
      el('h3', {}, `Week ${number(g.week)} `, el('span', { textContent: `seen in ${g.where}` })),
      el('div', {}, ...g.names.map((name) => {
        const box = el('input', { type: 'checkbox', checked: !!state.fields[name] });
        box.addEventListener('change', () => {
          if (box.checked) state.fields[name] = true; else delete state.fields[name];
          save(); refresh();
        });
        return el('label', { className: 'field' }, box, el('code', { textContent: name }));
      })));
  }

  function build() {
    const list = phases();
    $('stack').replaceChildren(...list.map((p, i) => el('div', { className: `group${i === list.length - 1 ? ' final' : ''}` },
      el('ol', {}, ...p.weeks.map((w) => el('li', {}, el('a', { className: 'layer', href: `#${w.id}`, id: `nav-${w.id}` },
        el('b', { textContent: number(w.id) }), el('span', { textContent: w.title }))))),
      el('a', { className: 'join', href: `#gate-${p.id}`, id: `nav-gate-${p.id}` }, el('i'), el('span', { textContent: `Phase ${i + 1} gate` })))));

    $('phases').replaceChildren(...list.map((p, i) => el('section', { className: 'phase', id: p.id },
      el('h2', { textContent: `Phase ${i + 1}: ${p.title}` }),
      el('p', { html: p.intro }),
      el('div', { className: 'weeks' }, ...p.weeks.map(weekNode)),
      el('div', { className: 'gate', id: `gate-${p.id}` },
        el('h3', {}, i === list.length - 1 ? 'Final gate: the four goal tests' : `Gate: before starting Phase ${i + 2}`, el('span', { className: 'passed' })),
        ...p.gate.map(task)))));

    $('models').replaceChildren(...PLAN.models.filter(hasWeek).map(modelNode));
    $('upgrades').replaceChildren(...PLAN.upgrades.filter(hasWeek).map(upgradeNode));
    $('field-groups').replaceChildren(...PLAN.fields.filter(hasWeek).map(fieldGroup));
    $('start').value = state.start;
    $('short').checked = state.short;
    refresh();
  }

  // ---------- Everything derived from the state ----------
  function comparison(label, mine, published, exact) {
    if (!(mine > 0) || !(published > 0)) return null;
    const off = Math.abs(mine - published) / published;
    // Exact means the same whole number of parameters.
    const ok = exact ? Math.round(mine * 1e9) === Math.round(published * 1e9) : off <= 0.05;
    const verdict = exact
      ? (ok ? 'exact match' : 'not exact yet')
      : `${trim(off * 100)}% off, ${ok ? 'within 5%' : 'outside 5%'}`;
    const figure = exact ? `${Math.round(published * 1e9).toLocaleString('en-GB')} parameters` : `${published}B`;
    return el('span', {}, `${label}: published ${figure}, `, el('span', { className: ok ? 'ok' : 'off', textContent: verdict }), '. ');
  }

  function refresh() {
    const list = weeks();
    const start = parseDay(state.start);
    const now = today();
    const all = steps();
    const current = all.find((s) => !complete(s.tasks));

    for (const [i, w] of list.entries()) {
      const tasks = tasksOf(w);
      const n = count(tasks);
      const from = start + i * 7 * DAY;
      const node = $(w.id);
      node.classList.toggle('complete', n === tasks.length);
      node.querySelector('.meta').textContent = `${n} of ${tasks.length} · ${shortDate(from)} – ${shortDate(from + 6 * DAY)}`;
      $(`nav-${w.id}`).style.setProperty('--done', n / tasks.length);
    }
    for (const s of all) {
      const nav = $(`nav-${s.anchor}`);
      nav.classList.toggle('complete', complete(s.tasks));
      nav.classList.toggle('current', s === current);
      if (s === current) nav.setAttribute('aria-current', 'step'); else nav.removeAttribute('aria-current');
      if (!s.week) $(s.anchor).querySelector('.passed').textContent = complete(s.tasks) ? ' (passed)' : '';
    }

    const tasks = all.flatMap((s) => s.tasks);
    const hours = list.reduce((sum, w) => sum + (state.hours[w.id] || 0), 0);
    const left = all.filter((s) => s.week && !complete(s.tasks)).length;
    // One plan week per remaining week, counted from the start of the current one.
    const thisWeek = start + Math.max(Math.floor((now - start) / (7 * DAY)), 0) * 7 * DAY;
    const finish = thisWeek + Math.max(left * 7 - 1, 0) * DAY;
    const facts = [
      ['Tasks done', `${count(tasks)} of ${tasks.length}`],
      ['Hours', `${trim(hours)} of ${list.length * PLAN.hoursPerWeek}`],
      ['Gates passed', `${all.filter((s) => !s.week && complete(s.tasks)).length} of ${PLAN.phases.length}`],
      current ? ['Expected finish', longDate(finish)] : ['Status', 'Finished'],
    ];
    $('facts').replaceChildren(...facts.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));

    const go = $('continue');
    go.hidden = !current;
    if (current) { go.href = `#${current.anchor}`; go.textContent = `${count(tasks) ? 'Continue' : 'Start'} with ${current.label}`; }
    pace(current, all, list, start, now);

    for (const m of PLAN.models.filter(hasWeek)) {
      const s = state.models[m.id] || {};
      const pub = m.custom ? { total: Number(s.pubTotal), active: Number(s.pubActive) } : m;
      $(`model-${m.id}`).querySelector('.result').replaceChildren(...[
        comparison('Total', Number(s.total), pub.total, m.exact),
        m.active === null ? null : comparison('Active', Number(s.active), pub.active, false),
      ].filter(Boolean));
    }

    const names = PLAN.fields.filter(hasWeek).flatMap((g) => g.names);
    $('field-count').textContent = `${names.filter((n) => state.fields[n]).length} of ${names.length} so far.`;
  }

  function pace(current, all, list, start, now) {
    const node = $('pace');
    node.className = '';
    if (!current) { node.textContent = 'All weeks and gates are done.'; return; }
    if (now < start) {
      const days = Math.round((start - now) / DAY);
      node.textContent = `Starts ${format(start, { weekday: 'long', day: 'numeric', month: 'long' })}, in ${plural(days, 'day')}.`;
      return;
    }
    // Position by work: a gate counts as part of the week before it.
    const at = all.slice(0, all.indexOf(current) + 1).filter((s) => s.week).length;
    const calendar = Math.floor((now - start) / (7 * DAY)) + 1;
    const behind = Math.min(calendar, list.length + 1) - at;
    if (behind > 0) { node.className = 'late'; node.textContent = `${plural(behind, 'week')} behind the calendar.`; }
    else if (behind < 0) node.textContent = `${plural(-behind, 'week')} ahead of the calendar.`;
    else node.textContent = 'On schedule.';
  }

  // ---------- Navigation ----------
  function reveal() {
    const target = location.hash.length > 1 && $(decodeURIComponent(location.hash.slice(1)));
    if (target && target.matches('details.week')) { target.open = true; target.scrollIntoView(); }
  }
  addEventListener('hashchange', reveal);
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#w"]');
    if (link && link.getAttribute('href') === location.hash) reveal(); // same hash again: no hashchange fires
  });

  // ---------- Settings and backup ----------
  $('start').addEventListener('change', (e) => {
    if (!isDate(e.target.value)) { e.target.value = state.start; return; }
    state.start = e.target.value; save(); refresh();
  });
  $('short').addEventListener('change', (e) => { state.short = e.target.checked; save(); build(); });

  $('export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    el('a', { href: url, download: `study-plan-backup-${format(today(), { dateStyle: 'short' }).split('/').reverse().join('-')}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('backup-status').textContent = 'Backup downloaded.';
  });
  $('import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let raw;
    try { raw = JSON.parse(await file.text()); } catch { raw = null; }
    if (!isObject(raw) || raw.version !== 1 || !isObject(raw.done)) {
      $('backup-status').textContent = 'That file isn’t a backup from this page, so nothing was changed.';
      return;
    }
    const next = clean(raw);
    if (!confirm(`Replace the progress in this browser with this backup? It has ${plural(Object.keys(next.done).length, 'task')} ticked.`)) return;
    state = next; save(); build();
    $('backup-status').textContent = 'Backup restored.';
  });

  // Another tab saved: show its version, so the two don't overwrite each other.
  addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); const open = openWeeks(); build(); open.forEach((id) => { if ($(id)) $(id).open = true; }); } });
  const openWeeks = () => [...document.querySelectorAll('details.week[open]')].map((d) => d.id);
  // Dates move on while the page stays open.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

  build();
  save();
  const first = steps().find((s) => !complete(s.tasks));
  if (first && first.week) $(first.anchor).open = true;
  reveal();
})();
