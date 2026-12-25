/* =========================================================
   Bellah Family HQ – the new look (Dec 2026). Read DESIGN.md first.
   Loaded before app.js; everyone has it since Dec 26, 2026. A phone can go back in My view › Design, or with ?look=old; NL() says which one is on.
   Colors and type: look.css. The day's data, saving and the other pages: app.js.
   ========================================================= */
try { const q = new URLSearchParams(location.search).get('look'); if (/^(new|old)$/.test(q || '')) localStorage.setItem('dash-nl', q === 'new' ? '1' : '0'); } catch (_) {}
const NL = () => { try { return localStorage.getItem('dash-nl') !== '0'; } catch (_) { return true; } };
const nlRoot = () => {
  document.documentElement.toggleAttribute('data-nl', NL());
  if (NL() && !document.getElementById('nlfonts')){   // the extra weights load only here: they would change the current look
    const l = document.createElement('link'); l.id = 'nlfonts'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@500;700&family=Cinzel:wght@700&family=Spectral:wght@500;700&display=swap'; document.head.appendChild(l);
  }
};
nlRoot();

let nlG = '', nlQ = '';           // the gathering that's open; what's typed in Find
const nlWide = () => window.innerWidth >= 1000;
const nlSvg = (p, s) => `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const NL_GO = nlSvg('<path d="m9 5 7 7-7 7"/>', 20), NL_CHECK = nlSvg('<path d="m5 12.500 4.500 4.500L19 7"/>', 24),
  NL_BACK = nlSvg('<path d="m15 5-7 7 7 7"/>', 22), NL_FIND = nlSvg('<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>', 24);
const nlPlain = s => String(s || '').replace(/\s*\(example\)\s*$/i, '');
const nlTime = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
const nlDue = ms => { const m = Math.round(ms / 6e4); if (m <= 0) return 'now'; if (m < 60) return `in ${m} minute${m === 1 ? '' : 's'}`; const h = Math.floor(m / 60), r = m % 60; return `in ${h} hour${h === 1 ? '' : 's'}${r >= 10 && h < 3 ? ` ${r} min` : ''}`; };
const nlHas = f => myFeatures().indexOf(f) >= 0;
const nlN = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;

/** Which Today someone gets. People who live with an organizer get Day Line; the rest of the family gets Family Table.
    Anyone can choose for themselves in My view (kept on that phone). */
function nlTable(){
  const pick = load('dash-nltoday'); if (pick === 'table' || pick === 'line') return pick === 'table';
  if (isOrg()) return false;
  const mineHH = String(data.me.household || '').trim().toLowerCase();
  return !(mineHH && (data.people || []).some(p => p.role === 'Organizer' && String(p.household || '').trim().toLowerCase() === mineHH));
}

/* ----- small pieces ----- */
const nlPanel = (inner, cls) => `<div class="nl-panel ${cls || ''}">${inner}</div>`;
const nlLink = (attrs, a, b, n) => `<button class="nl-row" ${attrs}><span class="nl-t"><b>${a}</b>${b ? ` <span class="muted">${b}</span>` : ''}</span>${n ? `<span class="nl-n">${n}</span>` : ''}${NL_GO}</button>`;
const nlNeed = (a, b, btn) => `<div class="nl-need"><div><b>${a}</b><span class="muted">${b}</span></div>${btn}</div>`;
const nlSec = (t, body, extra) => body ? `<section class="nl-sec"><h2>${t}${extra || ''}</h2>${body}</section>` : '';
const nlSeg = g => ro() ? '' : `<div class="nl-seg">${[['Yes', 'I’m coming'], ['Maybe', 'Maybe'], ['No', 'Can’t']].map(([a, l]) => `<button data-rsvp="${esc(g.id)}" data-ans="${a}" aria-pressed="${!!g.mine && g.mine.answer === a}">${l}</button>`).join('')}</div>`;
const nlWhen = g => `${dayName(g.date)}${g.time ? ' at ' + nlTime(new Date(g.start)) + (new Date(g.start).getHours() < 12 ? ' in the morning' : '') : ''}`;

/* ----- what's waiting on this person: the same list for both Todays ----- */
function nlWaiting(skipG){
  const out = [], t = T();
  if (!ro()){
    if (nlHas('Gatherings')) (data.gatherings || []).filter(g => g.days >= 0 && g.days <= 60 && !g.mine && g.id !== skipG).slice(0, 3).forEach(g => out.push(nlNeed(esc(nlPlain(g.title)), nlWhen(g), `<button class="btn" data-nlg="${esc(g.id)}">Reply</button>`)));
    (data.polls || []).filter(p => p.open && !p.mine.length).slice(0, 3).forEach(p => out.push(nlNeed(esc(nlPlain(p.question)), (p.closes ? 'Poll closes ' + inDays(daysTo(p.closes)) : 'Open poll') + (p.voters ? `, ${p.voters} voted` : ''), '<button class="btn" data-go="polls">Vote</button>')));
  }
  if (nlHas('Bills & renewals')) (data.bills || []).filter(b => !b.paid && b.days !== null && b.days <= 3).forEach(b => out.push(nlNeed(esc(b.bill), `<span class="${b.days < 0 ? 'late' : ''}">Bill ${b.days < 0 ? inDays(b.days) : 'due ' + inDays(b.days)}</span>`, '<button class="btn" data-go="bills">Open</button>')));
  if (nlHas('Follow-ups')){ const f = (data.followups || []).filter(x => x.due && x.due <= t); if (f.length) out.push(nlNeed(nlN(f.length, 'follow-up') + ' due', esc(f.slice(0, 3).map(x => x.who).join(', ')), '<button class="btn" data-go="followups">Open</button>')); }
  return out;
}
/** Things nobody has said they'll bring, for gatherings this person is going to. */
const nlOpenItems = g => ro() ? [] : (g.bring || []).filter(b => !b.who).slice(0, 2).map(b => nlNeed(esc(b.item), 'Nobody has it yet', `<button class="btn" data-claim="${esc(b.row)}" data-gid="${esc(g.id)}" data-item="${esc(b.item)}">I’ll bring it</button>`));

/** One line for each of the other sections that has something to say, in the person's My view order. */
function nlRest(skip){
  const t = T(), { c } = counts(), R = {
    'Messages': () => c.chat ? ['chat', nlN(c.chat, 'new message'), esc([...new Set((data.channels || []).filter(x => x.unread).map(x => x.name))].slice(0, 2).join(', '))] : 0,
    'Week ahead': () => { const n = (data.events || []).filter(e => e.day > t && e.day <= plus(t, 7)).length; return n ? ['week', 'This week', nlN(n, 'event')] : 0; },
    'Shopping list': () => ['shopping', 'Shopping', c.shopping ? nlN(c.shopping, 'thing') + ' to get' : 'nothing needed'],
    'Meal plan': () => { const m = (data.meals || []).filter(x => x.date === t); return ['meals', 'Meals', m.length ? esc(m.map(x => x.what).slice(0, 2).join(', ')) : 'nothing planned today']; },
    'Home & car upkeep': () => c.upkeep ? ['upkeep', 'Upkeep', nlN(c.upkeep, 'thing') + ' due'] : 0,
    'Budget snapshot': () => (data.budget || []).length ? ['budget', 'Budget', c.budget ? c.budget + ' over' : 'on track'] : 0,
    'Savings goals': () => (data.goals || []).length ? ['goals', 'Savings goals', ''] : 0,
    'Numbers': () => { const n = (data.numbers || []).filter(x => x.latest); return n.length ? ['numbers', esc(n[0].name), fmtNum(n[0], n[0].latest[1])] : 0; },
    'Trips': () => { const x = (data.trips || []).find(y => y.days !== null && y.days >= 0 && y.days <= 90); return x ? ['trips', esc(x.trip), inDays(x.days)] : 0; },
    'Date nights': () => { const d = data.dateNights; return d ? ['dates-out', 'Date night', d.next ? dayName(d.next.allDay ? d.next.start : ymd(new Date(d.next.start))) : d.turn ? esc(d.turn) + '’s turn to plan' : 'nothing booked'] : 0; },
    'Important dates': () => { const d = (data.dates || []).find(x => x.days <= 14); return d ? ['dates', esc(d.name), inDays(d.days)] : 0; },
    'Notes board': () => { const n = (data.notes || []).find(x => x.pin); return n ? ['notes', esc(n.from || 'Note') + ':', esc(n.text.slice(0, 70))] : 0; },
    'Links': () => { const l = (data.links || []).filter(x => x.pin); return l.length ? ['links', 'Links', nlN(l.length, 'pinned', 'pinned')] : 0; },
    'Inventory alerts': () => c.inventory ? ['inventory', 'Running low', nlN(c.inventory, 'thing')] : 0,
    'Marketplace': () => c.market ? ['market', 'Marketplace', nlN(c.market, 'post')] : 0,
    'Stories': () => { const s = (data.stories || [])[0]; return s ? ['stories', esc(nlPlain(s.title)), 'a story from ' + esc(first(s.from))] : 0; },
    'Games': () => c.games ? ['games', 'Word-go and Geo-go', c.games === gameTotal() ? 'to play' : nlN(c.games, 'game') + ' left'] : 0,
  };
  return myFeatures().filter(f => R[f] && (skip || []).indexOf(f) < 0).map(f => R[f]()).filter(Boolean).map(x => nlLink(`data-go="${x[0]}"`, x[1], x[2])).join('');
}
const nlTop = big => `<div class="nl-top">${big}<button class="iconbtn" data-nlfind aria-label="Find anything">${NL_FIND}</button></div>`;
const nlNew = () => { const nf = newFeatures(); return nf.length ? `<div class="banner">New on this dashboard: <b>${nf.map(esc).join(', ')}</b>. <button class="btn sm" data-go="view">Add to my view</button> <button class="btn sm" data-dismiss>Not now</button></div>` : ''; };

/* ----- Today: Day Line ----- */
function nlDay(now){
  const evs = nlHas('Calendar') || nlHas('Week ahead') || nlHas('Gatherings') ? (data.events || []).map(e => ({ ...e, s: parseEv(e.start, e.allDay), en: parseEv(e.end, e.allDay) })) : [], t = T();
  const today = evs.filter(e => e.day === t), timed = today.filter(e => !e.allDay).sort((a, b) => a.s - b.s), allDay = today.filter(e => e.allDay);
  const on = timed.find(e => !e.done && e.s <= now && e.en > now), next = timed.find(e => !e.done && e.s > now), later = evs.filter(e => e.day > t).sort((a, b) => a.s - b.s)[0];
  const lead = next || on, gOf = e => e.gid && (data.gatherings || []).find(g => g.id === e.gid);
  const go = e => e.location ? `<a class="btn" href="${mapLink(e.location)}" target="_blank" rel="noopener">Directions</a>` : e.gid ? `<button class="btn" data-nlg="${esc(e.gid)}">Details</button>` : `<button class="btn" data-nlev="${esc(e.id)}">Details</button>`;
  const head = lead ? `<div class="nl-lead"><div><div class="nl-big">${lead === on ? 'Now' : nlTime(lead.s)}</div><div class="nl-sub">${esc(nlPlain(lead.title))}, ${lead === on ? 'until ' + nlTime(lead.en) : nlDue(lead.s - now)}</div></div>${go(lead)}</div>`
    : `<div class="nl-lead"><div><div class="nl-big t">${timed.length ? 'Done for today' : allDay.length ? esc(nlPlain(allDay[0].title)) : 'Nothing planned'}</div><div class="nl-sub">${later ? `Next: ${esc(nlPlain(later.title))}, ${dayName(later.day).replace(/^T/, 't')}` : 'The calendar is clear'}</div></div></div>`;
  // the one thing to do now: something promised for a gathering, then a bill or chore, then the first to-do
  const mineBring = (data.gatherings || []).filter(g => g.days >= 0 && g.days <= 1 && nlHas('Gatherings')).map(g => ({ g, b: (g.bring || []).filter(x => x.who === data.me.name) })).find(x => x.b.length);
  const rts = nlHas('Routines & chores') ? (data.routines || []).filter(r => r.dueToday && mine(r.who)) : [], left = rts.filter(r => !r.done);
  const todos = nlHas('To-dos') && data.tasks ? data.tasks.open.filter(x => mine(x.for)) : [];
  const nowCard = (title, sub, btn) => `<li class="now"><time>Now</time><i></i><div class="nl-now"><b>${title}</b><span class="muted">${sub}</span>${btn}</div></li>`;
  let act1 = '';
  if (mineBring) act1 = nowCard(esc(mineBring.b.map(x => x.item).join(' and ')), `You said you’d bring ${mineBring.b.length > 1 ? 'these' : 'it'} ${mineBring.g.days ? 'tomorrow' : 'today'}`, `<button class="btn go" data-nlg="${esc(mineBring.g.id)}">Open bring list</button>`);
  else if (left.length) act1 = nowCard(esc(left[0].name), left.length > 1 ? `${left.length} chores left today` : 'The last chore today', ro() ? '' : `<button class="btn go" data-routine="${esc(left[0].name)}" data-rwho="${esc(left[0].who)}">Done</button>`);
  else if (todos.length) act1 = nowCard(esc(todos[0].text), todos.length > 1 ? `${todos.length} to-dos` : 'Your last to-do', ro() ? '' : `<button class="btn go" data-task="${esc(todos[0].id)}">Done</button>`);
  const li = (cls, time, mark, body) => `<li class="${cls}"><time>${time}</time>${mark}<div>${body}</div></li>`;
  const row = e => { const g = gOf(e), sub = [g && g.headcount ? g.headcount + ' coming' : '', (e.who || []).map(esc).join(', '), e.location && !g ? esc(e.location) : ''].filter(Boolean).join(', '), past = e.done || e.en <= now;
    const inner = `<b>${esc(nlPlain(e.title))}</b>${sub ? `<span class="muted">${sub}</span>` : ''}`;
    return li(past ? 'done' : '', e.allDay ? 'All day' : nlTime(e.s), past ? `<i>${NL_CHECK}</i>` : '<i></i>', `<button class="nl-lnk" ${e.gid ? `data-nlg="${esc(e.gid)}"` : `data-nlev="${esc(e.id)}"`}>${inner}</button>`); };
  const doneR = rts.filter(r => r.done).length;
  const line = allDay.map(row).join('') + (doneR ? li('done', '', `<i>${NL_CHECK}</i>`, doneR === rts.length ? 'All chores done' : `${doneR} of ${rts.length} chores done`) : '')
    + timed.filter(e => e.done || e.s <= now).map(row).join('') + act1 + timed.filter(e => !e.done && e.s > now).map(row).join('');
  const chores = left.map(routineRow).join(''), tl = todos.slice(0, expanded.nltodo ? 99 : 5).map(taskRow).join('');
  const addE = !ro() && nlHas('Calendar') ? '<button class="btn sm" data-go="calendar">Add event</button>' : '';
  return nlPanel(nlTop(`<h1>${now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</h1>`) + head) + `<div class="nl-body"><div>${nlNew()}`
    + nlSec('Your day', line ? `<ol class="nl-line">${line}</ol>` : `<p class="muted nl-none">Nothing on your line today.</p>`, addE)
    + `</div><div>${nlSec('Waiting on you', nlWaiting().join(''))}`
    + nlSec('Chores', chores && left.length > 1 ? `<div class="nl-list">${chores}</div>` : '')
    + nlSec('To-dos', nlHas('To-dos') && data.tasks ? `<div class="nl-list">${tl}</div>${todos.length > 5 ? `<button class="lnk nl-more" data-expand="nltodo">${expanded.nltodo ? 'Show fewer' : `Show ${todos.length - 5} more`}</button>` : ''}${taskForm('')}` : '')
    + `<div class="nl-rest">${nlRest()}</div></div></div>`;
}

/* ----- Today: Family Table (everyone outside the organizers' household) ----- */
function nlFamily(now){
  const gs = nlHas('Gatherings') ? (data.gatherings || []).filter(g => g.days >= 0) : [], g = gs[0], t = T();
  const org = !ro() && on('Gatherings');
  const yes = g ? g.rsvps.filter(x => x.answer === 'Yes') : [];
  const ppl = yes.slice(0, 6).map((x, i) => `<span class="${i % 2 ? 'alt' : ''}">${esc(first(x.who).slice(0, 1).toUpperCase())}</span>`).join('');
  const hero = g ? nlTop(`<div class="nl-sub">${nlWhen(g)}</div>`) + `<h1 class="hero">${esc(nlPlain(g.title))}</h1>
      ${yes.length ? `<div class="nl-who"><span class="nl-avs" aria-hidden="true">${ppl}</span><span>${g.headcount} coming</span></div>` : '<div class="nl-who">No one has replied yet</div>'}
      ${g.mine || ro() ? '' : nlSeg(g)}<button class="btn ${g.mine || ro() ? 'go' : ''}" data-nlg="${esc(g.id)}">${(g.bring || []).length ? 'See who’s bringing what' : 'See the details'}</button>`
    : nlTop(`<div class="nl-sub">${now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</div>`) + `<h1 class="hero">Nothing planned yet</h1>${ro() ? '' : '<div class="nl-who">Be the one who gets everyone together</div>'}${org && nlHas('Gatherings') ? '<button class="btn go" data-nlplan>Plan a gathering</button>' : ''}`;
  const up = gs.slice(1).map(x => [x.date, nlPlain(x.title), `data-nlg="${esc(x.id)}"`])
    .concat(nlHas('Important dates') || nlHas('Family directory') ? (data.dates || []).filter(d => d.days <= 45).map(d => [d.date, d.name + (d.years ? ` (${d.years})` : ''), nlHas('Important dates') ? 'data-go="dates"' : '']) : [])
    .concat(nlHas('Calendar') ? (data.events || []).filter(e => !e.gid && !e.done && (e.allDay || new Date(e.end) > now)).map(e => [e.day, nlPlain(e.title), `data-nlev="${esc(e.id)}"`]) : [])
    .filter(x => x[0] >= t).sort((a, b) => a[0].localeCompare(b[0]));
  const upRow = x => { const d = x[0] === t ? 'Today' : pd(x[0]).toLocaleDateString([], { month: 'short', day: 'numeric' }); return `<${x[2] ? 'button' : 'div'} class="nl-up" ${x[2]}><span class="muted">${d}</span><b>${esc(x[1])}</b></${x[2] ? 'button' : 'div'}>`; };
  const need = (g && g.mine && g.mine.answer !== 'No' ? nlOpenItems(g) : []).concat(nlWaiting(g && g.id));
  const chores = nlHas('Routines & chores') ? (data.routines || []).filter(r => r.dueToday && !r.done && mine(r.who)).map(routineRow).join('') : '';
  const todos = nlHas('To-dos') && data.tasks ? data.tasks.open.filter(x => mine(x.for)) : [];
  return nlPanel(hero, 'fam') + `<div class="nl-body"><div>${nlNew()}` + nlSec('Waiting on you', need.join('') || '<p class="muted nl-none">You’re all caught up.</p>') + nlSec('Coming up', up.slice(0, 5).map(upRow).join(''))
    + `</div><div>${nlSec('Chores', chores ? `<div class="nl-list">${chores}</div>` : '')}${nlSec('To-dos', todos.length ? `<div class="nl-list">${todos.slice(0, 5).map(taskRow).join('')}</div>` : '')}<div class="nl-rest">${nlRest(['Important dates', 'Week ahead'])}</div></div></div>`;
}
const nlToday = now => nlTable() ? nlFamily(now) : nlDay(now);

/* ----- Gatherings: a list, and one page for each ----- */
function nlGatherings(){
  const gs = data.gatherings || [], g = gs.find(x => x.id === nlG);
  if (!g){ nlG = '';
    return nlPanel(nlTop('<h1>Gatherings</h1>')) + `<div class="nl-one">${gs.length ? gs.map(x => nlLink(`data-nlg="${esc(x.id)}"`, esc(nlPlain(x.title)), `<span class="nl-2">${nlWhen(x)}${x.headcount ? ', ' + x.headcount + ' coming' : ''}</span>`, x.mine || ro() ? '' : 'Reply')).join('') : '<p class="muted">No gatherings planned yet.</p>'}
      ${ro() ? '' : `<section class="nl-sec" id="nlplan"><h2>Plan a gathering</h2>${form('gathering', `<input name="title" placeholder="What’s the occasion?" maxlength="200" aria-label="Gathering" class="nl-w"><input name="date" type="date" value="${T()}" aria-label="Date"><input name="time" type="time" aria-label="Time"><input name="where" placeholder="Where" maxlength="200" aria-label="Where"><input name="details" placeholder="Details (optional)" maxlength="2000" aria-label="Details"><button class="btn go">Add gathering</button>`)}</section>`}</div>`; }
  const by = a => g.rsvps.filter(x => x.answer === a), names = l => l.map(x => esc(x.who) + (x.count > 1 ? ` (${x.count})` : '')).join(', '), yes = by('Yes'), may = by('Maybe'), no = by('No'), ans = g.mine ? g.mine.answer : '';
  const item = b => { const me = b.who === data.me.name, del = !ro() && (isOrg() || b.by === data.me.name), at = `data-claim="${esc(b.row)}" data-gid="${esc(g.id)}" data-item="${esc(b.item)}"`;
    return `<div class="nl-need"><div><b>${esc(b.item)}</b><span class="muted">${me ? 'You' : b.who ? esc(b.who) : 'Nobody yet'}</span></div>${ro() || (b.who && !me) ? '' : me ? `<button class="btn go" ${at} data-undo="1" aria-label="You’re bringing ${esc(b.item)}. Tap to take it back">You’ve got it</button>` : `<button class="btn" ${at}>I’ll bring it</button>`}
      ${del ? `<button class="iconbtn nl-x" data-bdel="${esc(b.row)}" data-gid="${esc(g.id)}" data-item="${esc(b.item)}" aria-label="Remove ${esc(b.item)}">${nlSvg('<path d="M6 6l12 12M18 6 6 18"/>', 18)}</button>` : ''}</div>`; };
  return nlPanel(`<button class="nl-back" data-nlg="">${NL_BACK}Gatherings</button><h1>${esc(nlPlain(g.title))}</h1><div class="nl-sub">${nlWhen(g)}${g.host ? `. ${esc(g.host)} is hosting` : ''}</div>${nlSeg(g)}
      ${!ro() && (ans === 'Yes' || ans === 'Maybe') ? `<label class="nl-cnt">How many of you? <select data-rsvpcount="${esc(g.id)}" data-ans="${ans}">${Array.from({ length: 12 }, (_, i) => i + 1).map(n => `<option ${g.mine.count === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}`)
    + `<div class="nl-one">${g.where || g.details || g.by ? `<div class="nl-info">${g.where ? `<a class="btn" href="${mapLink(g.where)}" target="_blank" rel="noopener">Directions to ${esc(g.where)}</a>` : ''}${g.details ? `<p>${esc(g.details)}</p>` : ''}${g.by ? `<p class="muted">Please reply by ${esc(dayName(g.by))}</p>` : ''}</div>` : ''}
      <section class="nl-sec"><h2>${g.headcount} coming</h2><p class="muted nl-none">${[yes.length ? names(yes) : 'No one has said yes yet', may.length ? 'Maybe: ' + names(may) : '', no.length ? 'Can’t make it: ' + names(no) : ''].filter(Boolean).join('<br>')}</p></section>
      <section class="nl-sec"><h2>Bring list</h2>${(g.bring || []).map(item).join('') || '<p class="muted nl-none">Nothing on the list yet.</p>'}
      ${form('bring', `<input name="item" placeholder="Add something to bring" maxlength="200" aria-label="Item"><label class="nl-ck"><input type="checkbox" name="mine" checked> I’ll bring it</label><button class="btn">Add</button>`, `data-gid="${esc(g.id)}"`)}</section>
      ${!ro() && (isOrg() || g.host === data.me.name) ? `<button class="lnk nl-del" data-gdel="${esc(g.id)}">Delete this gathering</button>` : ''}</div>`;
}

/* ----- Find: search on top, then every section ----- */
const NL_GROUPS = [
  ['Our family', ['Messages', 'Family directory', 'Stories', 'Recipes', 'Important dates', 'Games', 'Marketplace']],
  ['Getting together', ['Gatherings', 'Calendar', 'Week ahead', 'Polls', 'Trips', 'Date nights']],
  ['Around the house', ['To-dos', 'Shopping list', 'Meal plan', 'Routines & chores', 'Home & car upkeep', 'Notes board', 'Inventory alerts']],
  ['Money and more', ['Bills & renewals', 'Budget snapshot', 'Savings goals', 'Numbers', 'Links', 'Follow-ups']],
];
const nlTile = (attrs, ic, label, n, late) => `<button class="nl-f" ${attrs}>${navIc(ic)}<span class="nl-t">${label}</span>${n ? `<span class="nl-n ${late ? 'warn' : ''}">${n > 99 ? '99+' : n}</span>` : ''}</button>`;
function nlFind(){
  return nlPanel(`<h1>Find</h1><label class="nl-search">${NL_FIND}<input type="search" id="nlq" placeholder="Search people, recipes, dates" value="${esc(nlQ)}" aria-label="Search" autocomplete="off"></label>`) + `<div id="nlres">${nlResults()}</div>`;
}
function nlResults(){
  const q = nlQ.trim().toLowerCase(), { c, late } = counts(), feats = myFeatures();
  if (q.length < 2){
    const known = NL_GROUPS.reduce((a, g) => a.concat(g[1]), []), rest = feats.filter(f => known.indexOf(f) < 0);
    const grp = (t, xs) => xs.length ? `<section class="nl-sec"><h2>${t}</h2><div class="nl-fs">${xs.join('')}</div></section>` : '';
    const f1 = f => { const k = tabOf(f); return nlTile(`data-tab="${k}"`, k, esc(TABNAME[k] || f), c[k], late[k]); };
    return NL_GROUPS.map(([t, fs], i) => grp(t, fs.concat(i === 3 ? rest : []).filter(f => feats.indexOf(f) >= 0).map(f1))).join('')
      + grp('You', [nlTile('data-go="view"', 'view', 'My view'), data.admin && isOrg() ? nlTile('data-go="people"', 'people', 'People and codes') : '', nlTile('data-refresh', 'routines', 'Refresh'), data.signin ? nlTile('data-signout', 'signout', 'Sign out') : ''].filter(Boolean));
  }
  const hit = (...xs) => xs.join(' ').toLowerCase().indexOf(q) >= 0, out = [], add = (f, k, a, b, attrs) => { if (feats.indexOf(f) >= 0) out.push([k, esc(a), b ? esc(b) : '', attrs || `data-go="${k}"`]); };
  feats.forEach(f => { const k = tabOf(f), n = TABNAME[k] || f; if (hit(f, n)) add(f, k, n, 'Section'); });
  (data.directory || []).forEach(x => { if (hit(x.name, x.household, x.notes)) add('Family directory', 'directory', x.name, x.phone || x.household); });
  (data.gatherings || []).forEach(x => { if (hit(x.title, x.where, x.host, x.details, (x.bring || []).map(b => b.item).join(' '))) add('Gatherings', 'gatherings', nlPlain(x.title), dayName(x.date), `data-nlg="${esc(x.id)}"`); });
  (data.recipes || []).forEach(x => { if (hit(x.name, x.from, x.category, x.ingredients)) add('Recipes', 'recipes', x.name, x.from, `data-nlrec="${esc(x.id)}"`); });
  (data.dates || []).forEach(x => { if (hit(x.name, x.type)) add('Important dates', 'dates', x.name, dayName(x.date)); });
  (data.events || []).forEach(x => { if (!x.gid && hit(x.title, x.location, (x.who || []).join(' '))) add('Calendar', 'calendar', x.title, dayName(x.day), `data-nlev="${esc(x.id)}"`); });
  (data.stories || []).forEach(x => { if (hit(x.title, x.about, x.from, x.story)) add('Stories', 'stories', x.title, x.from); });
  (data.polls || []).forEach(x => { if (hit(x.question)) add('Polls', 'polls', x.question, x.open ? 'Open' : 'Closed'); });
  (data.notes || []).forEach(x => { if (hit(x.text, x.from)) add('Notes board', 'notes', x.text.slice(0, 60), x.from); });
  ((data.tasks || {}).open || []).forEach(x => { if (hit(x.text)) add('To-dos', 'todos', x.text, x.list); });
  (data.shopping || []).forEach(x => { if (!x.got && hit(x.item, x.store)) add('Shopping list', 'shopping', x.item, x.store); });
  (data.trips || []).forEach(x => { if (hit(x.trip, x.where)) add('Trips', 'trips', x.trip, x.where); });
  (data.links || []).forEach(x => { if (hit(x.name || x.title || '', x.url || '')) add('Links', 'links', x.name || x.title || x.url, ''); });
  (data.market || []).forEach(x => { if (x.status !== 'Done' && hit(x.what, x.details, x.from)) add('Marketplace', 'market', x.what, x.from); });
  return `<section class="nl-sec"><h2>${out.length ? nlN(out.length, 'match', 'matches') : 'No matches'}</h2>${out.slice(0, 40).map(x => `<button class="nl-f wide" ${x[3]}>${navIc(x[0])}<span class="nl-t"><b>${x[1]}</b>${x[2] ? `<span class="muted">${x[2]}</span>` : ''}</span></button>`).join('') || '<p class="muted nl-none">Try a name, a dish or a place.</p>'}</section>`;
}

/** Above sign-in and problem screens: whose app this is (phones have no top bar in the new look). */
const nlHello = () => nlPanel(`<div class="nl-hello"><span class="logomark"></span><div><h1>${esc((signInfo && signInfo.name) || 'Family HQ')}</h1>${signInfo && signInfo.tagline ? `<div class="nl-sub">${esc(signInfo.tagline)}</div>` : ''}</div></div>`, 'hello');

/* ----- every other page keeps its own layout under a titled panel ----- */
function nlPage(now){
  if (tab === 'today') return nlToday(now);
  if (tab === 'find') return nlFind();
  if (tab === 'gatherings') return nlGatherings();
  const v = (VIEWS[tab] || (() => nlToday(now)))(now);
  if (tab === 'chat' && chat.open) return v;
  const t = tab === 'view' ? 'My view' : tab === 'people' ? 'People and codes' : TABNAME[tab] || 'Today';
  const act1 = tab === 'chat' && !ro() ? `<button class="iconbtn" data-cnew aria-label="New message">${SVG_EDIT}</button>` : `<button class="iconbtn" data-nlfind aria-label="Find anything">${NL_FIND}</button>`;
  return nlPanel(`<div class="nl-top"><h1>${esc(t)}</h1>${act1}</div>`) + v;
}
/** In My view: go back to the earlier design (and return), and which Today to open on. */
function nlViewCard(){
  const pick = load('dash-nltoday') || '', seg = (attr, xs, cur) => `<span class="seg">${xs.map(([k, l]) => `<button type="button" ${attr}="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</span>`;
  return card('Design', `<div class="row" style="align-items:center;flex-wrap:wrap"><span class="txt">Version<div class="muted sm">Only changes this ${deviceKind()}.</div></span>${seg('data-nlset', [['1', 'New'], ['0', 'Earlier']], NL() ? '1' : '0')}</div>`
    + (NL() ? `<div class="row" style="align-items:center;flex-wrap:wrap"><span class="txt">Today screen<div class="muted sm">Automatic gives an organizer’s household their day, and everyone else the next gathering.</div></span>${seg('data-nltoday', [['', 'Automatic'], ['line', 'My day'], ['table', 'Family']], pick)}</div>` : ''));
}

/* ----- the compass, drawn flat. Same parts and ids as the brass one, so turning, tapping and the keyboard work the same ----- */
function nlCompass(el, g){
  const { x, y, r, F, B } = g, sz = 2 * B + 16, n = NAV.dial.length, step = cpStep(), MR = (F + B) / 2 + 1; let marks = '';
  for (let i = 0; i < 60; i++) marks += `<line x1="0" y1="${-F}" x2="0" y2="${-F + (i % 5 ? 4 : 8)}" stroke="var(--ink)" stroke-width="${i % 5 ? 1 : 2}" transform="rotate(${i * 6})"/>`;
  el.innerHTML = `<div class="nl-cphead"><h1>Where to?</h1><p>Turn the compass, or tap a symbol</p></div>
  <svg id="bezel" width="${sz}" height="${sz}" viewBox="${-sz / 2} ${-sz / 2} ${sz} ${sz}" style="left:${x - sz / 2}px;top:${y - sz / 2}px" aria-hidden="true">
    <defs><path id="cpmp" d="M0 ${MR - 9.5} a${MR - 9.5} ${MR - 9.5} 0 1 1 .1 0"/></defs>
    <circle r="${B}" fill="var(--ring)"/><circle r="${F}" fill="var(--bg)"/>${marks}
    <text font-family="Cinzel,Georgia,serif" font-weight="600" font-size="13" fill="var(--onring)"><textPath href="#cpmp" textLength="${(2 * Math.PI * (MR - 9.5) * .995).toFixed(1)}" lengthAdjust="spacing">${'PARA VIVIR SIN MIEDO ✶ BELLAH ✶ '.repeat(2)}</textPath></text></svg>
  <svg id="cpneedle" width="24" height="18" viewBox="0 0 24 18" style="left:${x - 12}px;top:${y - B - 20}px" aria-hidden="true"><path d="M2 1h20L12 17z" fill="var(--mark)"/></svg>
  <button id="cphub" style="left:${x}px;top:${y}px"><svg viewBox="-59 -59 118 118" aria-hidden="true"><text id="cpnametxt" class="hn" text-anchor="middle" y="1"><tspan id="cpname"></tspan></text><text class="hs" y="20" text-anchor="middle">Open</text></svg><span class="sr" id="cpnamesr"></span></button>`
    + NAV.dial.map(k => `<button class="cpi" data-ck="${k}" aria-label="${esc(NAV.names[k] || k)}" title="${esc(NAV.names[k] || k)}">${navIc(k)}${NAV.badge(k) ? '<span class="dot"></span>' : ''}</button>`).join('')
    + `<button id="cpall" style="left:${x}px;top:${y + B + 26}px">${NL_FIND}Find anything</button>`;
  cpPlace(true);
}

/* ----- taps. This listener runs first (capture), so a tap to another section always closes an open gathering ----- */
function nlSwap(on1){ save('dash-nl', on1 ? '1' : '0'); nlRoot(); nlG = ''; if (CP.open) compassClose(); render(); window.scrollTo(0, 0); }
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || typeof data === 'undefined' || !data) return;
  const d = b.dataset, stop = () => ev.stopPropagation();
  if (d.nlset !== undefined){ stop(); nlSwap(d.nlset === '1'); return; }
  if (!NL()) return;
  if (d.nltoday !== undefined){ stop(); save('dash-nltoday', d.nltoday); render(); return; }
  if (d.tab || d.go || b.id === 'crown'){ nlG = ''; if (d.tab !== 'find') nlQ = ''; return; }
  if (d.nlg !== undefined){ stop(); nlG = d.nlg; if (tab !== 'gatherings') goTab('gatherings'); else { window.scrollTo(0, 0); render(); } return; }
  if ('nlplan' in d){ stop(); nlG = ''; goTab('gatherings'); const s = document.getElementById('nlplan'); if (s) s.scrollIntoView(); return; }
  if ('nlfind' in d){ stop(); nlQ = ''; goTab('find'); return; }
  if (d.nlev !== undefined){ stop(); if (!nlHas('Calendar')){ goTab(nlHas('Week ahead') ? 'week' : 'today'); return; } evOpen = d.nlev; goTab('calendar'); const o = document.querySelector(`[data-evopen="${CSS.escape(d.nlev)}"]`); if (o) o.scrollIntoView({ block: 'center' }); return; }
  if (d.nlrec !== undefined){ stop(); open[d.nlrec] = true; const r = (data.recipes || []).find(x => x.id === d.nlrec); recipeQ = r ? r.name : ''; goTab('recipes'); }
}, true);
document.addEventListener('input', ev => { if (ev.target.id === 'nlq'){ nlQ = ev.target.value; const r = document.getElementById('nlres'); if (r) r.innerHTML = nlResults(); } });
