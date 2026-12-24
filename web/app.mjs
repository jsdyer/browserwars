import { buildIndex, comparison, example, exportComparison, firstUse, fragment, nearest, parseLink, status } from './model.mjs';

const $ = s => document.querySelector(s);
const names = {standard:'Standard', prefixed:'Prefixed', disabled:'Prefix off', absent:'No support'};
const localDate = date => new Date(date + 'T00:00:00Z').toLocaleDateString('en-CA', {timeZone:'UTC', day:'numeric', month:'short', year:'numeric'});
const shortName = r => (r.family === 'ie' ? 'IE' : r.name) + ' ' + r.version;
function element(type, text, className) {
  const el = document.createElement(type);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function anchor(text, url) {
  const a = element('a', text);
  a.href = url;
  return a;
}
function button(text, run, className) {
  const b = element('button', text, className);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
}

function openLab(data) {
  const db = buildIndex(data);
  const github = 'https://github.com/mdn/browser-compat-data/blob/v' + db.version + '/';
  const propertyURL = prop => github + 'css/properties/' + prop + '.json';
  const dateURL = browser => github + 'browsers/' + browser + '.json';
  let state = parseLink(db, location.hash);
  const panels = {};
  function update(next, scroll = false) {
    state = {...state, ...next};
    history.replaceState(null, '', fragment(state));
    render();
    if (scroll) {
      $('#effect').focus({preventScroll:true});
      $('#studio').scrollIntoView({block:'start'});
    }
  }
  for (const row of db.examples) {
    $('#examples').append(button(row[0], () => update(example(row))));
  }
  for (const [key, f] of Object.entries(db.features)) $('#effect').add(new Option(f.label + ' · ' + key, key));
  $('#effect').onchange = e => update({feature:e.target.value});
  $('#prefix').onchange = e => update({prefix:e.target.checked});
  $('#swap').onclick = () => update({left:state.right, right:state.left});
  $('#copy').onclick = async () => {
    const url = new URL(fragment(state), location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      $('#copy-status').textContent = 'Link copied.';
    } catch {
      const el = $('#link');
      el.hidden = false;
      el.value = url;
      el.select();
      $('#copy-status').textContent = 'Copy the selected link.';
    }
  };
  $('#export').onclick = () => {
    const url = URL.createObjectURL(new Blob([exportComparison(db,state)],{type:'text/csv;charset=utf-8'}));
    const link = anchor('Download', url);
    link.download = 'browser-wars-' + state.left + '-vs-' + state.right + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  for (const side of ['left','right']) {
    const view = $('#window').content.firstElementChild.cloneNode(true);
    view.id = side;
    const family = view.querySelector('.family'), versions = view.querySelector('.version');
    for (const [id, browser] of Object.entries(db.browsers)) family.add(new Option(id === 'ie' ? 'IE' : browser.name,id));
    family.setAttribute('aria-label', side + ' browser');
    versions.setAttribute('aria-label', side + ' release');
    family.onchange = () => update({[side]:nearest(db,family.value,state[side]).id});
    versions.onchange = () => update({[side]:versions.value});
    $('#pair').append(view);
    panels[side] = view;
  }
  const dates = [...db.releases.values()].map(v=>v.date).sort();
  $('#edition').textContent = 'MDN Browser Compatibility Data v' + db.version + ' · ' + localDate(db.edition) + '. This edition covers ' + db.releases.size + ' desktop releases (' + dates[0].slice(0,4) + '–' + dates.at(-1).slice(0,4) + ') and ' + Object.keys(db.features).length + ' selected CSS properties. Switching browsers picks the nearest release date in that family.';
  function renderWindow(side) {
    const node = sel => panels[side].querySelector(sel);
    const {feature, prefix} = state;
    const {name, version, family, id, date} = db.releases.get(state[side]);
    const {on, rule, kind} = status(db,id,feature,prefix);
    const label = name + ' ' + version;
    panels[side].setAttribute('aria-label',label);
    node('.window-title').textContent = label;
    node('.family').value = family;
    const select = node('.version');
    if (select.dataset.family !== family) {
      select.replaceChildren();
      for (const v of db.families.get(family)) select.add(new Option(v.version + ' · ' + v.date.slice(0,4),v.id));
      select.dataset.family = family;
    }
    select.value = id;
    const sample = node('.sticker');
    sample.removeAttribute('style');
    sample.classList.toggle('underline',feature.startsWith('text-decor') || feature === 'text-underline-offset');
    const {value} = db.features[feature];
    if (on) sample.style.setProperty(feature,value);
    const mini = $('.mini-' + side);
    const icon = element('div','','chip');
    icon.append(sample.cloneNode(true));
    mini.replaceChildren(element('b',shortName(db.releases.get(id))),icon);
    node('.state').className = 'state ' + kind;
    node('.state').textContent = names[kind];
    node('.date').textContent = localDate(date);
    node('.date').href = dateURL(family);
    node('.date').title = 'MDN release dates for ' + name;
    node('code').textContent = (on ? rule.prefix : '') + feature + ': ' + value + ';';
    const first = firstUse(db, family, feature, prefix);
    if (on) node('p').textContent = 'Applied. This spelling starts in ' + name + ' ' + rule.from + (rule.until ? ' and is removed in ' + rule.until : '') + '.';
    else if (rule) node('p').textContent = 'Ignored. Enable prefixes to try ' + rule.prefix + feature + '.';
    else if (!first) node('p').textContent = 'Ignored. No matching support recorded in this family.';
    else if (first.date > date) node('p').textContent = 'Ignored. Support starts in ' + shortName(first) + ' with these settings.';
    else node('p').textContent = 'Ignored. The selected version lacks support despite an earlier match.';
  }

  function renderRace() {
    const {feature,prefix} = state;
    const firsts = [...db.families.keys()].map(id=>({id,row:firstUse(db,id,feature,prefix)}))
      .sort((a,b)=>(a.row?.date || 'z').localeCompare(b.row?.date || 'z'));
    const start = Number(dates[0].slice(0,4)), end = Number(dates.at(-1).slice(0,4));
    $('#chart-title').textContent = 'Who got ' + feature + ' first?';
    $('#chart-note').textContent = 'Earliest recorded desktop releases, ' + start + '–' + end + (prefix ? ', including prefixed support.' : ', standard spelling only.') + ' Choose a row to load that release on the right.';
    $('#race').replaceChildren();
    for (const {id,row} of firsts) {
      const line = row ? button('',()=>update({right:row.id},true),'race-line') : element('div','','race-line unavailable');
      const track = element('span','','track');
      const info = element('span','','stamp');
      if (row) {
        const marker = element('span','','marker');
        marker.style.left = 100 * (Number(row.date.slice(0,4)) - start) / Math.max(1,end-start) + '%';
        track.append(marker);
        const r = status(db,row.id,feature,prefix).rule;
        info.append(element('strong',localDate(row.date)),element('span',r.prefix || 'standard'));
      } else info.textContent = 'No match';
      line.append(element('b',row ? shortName(row) : db.browsers[id].name),track,info);
      $('#race').append(line);
    }
    const labels = element('div','','axis');
    labels.append(element('span',String(start)),element('span',String(end)));
    $('#race').append(labels);
    const references = element('p','','caption');
    references.append(anchor(feature+' records',propertyURL(feature)), document.createTextNode(' · Release dates by family '));
    for (const [key,browser] of Object.entries(db.browsers)) {
      references.append(document.createTextNode(' '),anchor(key === 'ie' ? 'IE' : browser.name,dateURL(key)));
    }
    $('#race').append(references);
  }

  function render() {
    $('#copy-status').textContent = '';
    $('#link').hidden = true;
    $('#effect').value = state.feature;
    $('#prefix').checked = state.prefix;
    [...$('#examples').children].forEach((el,i) => el.setAttribute('aria-pressed',String(fragment(example(db.examples[i]))===fragment(state))));
    renderWindow('left');
    renderWindow('right');
    const feature = db.features[state.feature];
    $('#verdict').replaceChildren(anchor(state.feature + ' ↗',propertyURL(state.feature)),element('span',feature.note),
      element('span', ['left','right'].map(k=>shortName(db.releases.get(state[k]))+' '+names[status(db,state[k],state.feature,state.prefix).kind]).join('. '), 'visually-hidden'));
    renderRace();
    const a=db.releases.get(state.left), b=db.releases.get(state.right);
    $('#a').textContent = shortName(a);
    $('#b').textContent = shortName(b);
    const rows = comparison(db, state);
    const difference = rows.filter(r=>r.left.on!==r.right.on).length;
    $('#tally').textContent = difference + ' of ' + rows.length + ' effects work in only one of the two versions with these settings. Select any property to see its effect.';
    $('#matrix').replaceChildren();
    for (const row of rows) {
      const line=button('',()=>update({feature:row.prop},true),'property');
      line.setAttribute('aria-pressed',String(state.feature===row.prop));
      line.append(element('span',row.prop),element('span',names[row.left.kind],row.left.kind),element('span',names[row.right.kind],row.right.kind));
      $('#matrix').append(line);
    }
    $('#sources-for').replaceChildren(anchor(state.feature+' support statements', propertyURL(state.feature)),document.createTextNode(' · '),anchor(shortName(a)+' release records',dateURL(a.family)),document.createTextNode(' · '),anchor(shortName(b)+' release records',dateURL(b.family)));
  }
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#left=')){ state=parseLink(db,location.hash); render(); }});
  render();
  $('#workspace').hidden = false;
  $('#loading').hidden = true;
}

fetch('./data/compat.json').then(r=>{
  if (!r.ok) throw Error('Missing edition');
  return r.json();
}).then(openLab).catch(()=>{ $('#loading').textContent='The compatibility records could not be opened. Reload this page to try again, or use the MDN source below.'; });
