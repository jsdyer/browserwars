/** All release comparisons use MDN's index. Never convert e.g. 12.1 to a decimal. */
export function buildIndex(data) {
  const releases = new Map(), families = new Map();
  for (const [family, browser] of Object.entries(data.browsers)) {
    const versions = browser.versions.map(([version, date, index]) => ({
      family, id: family + '-' + version, name: browser.name, version, date, index
    })).sort((a, b) => a.index - b.index);
    families.set(family, versions);
    for (const item of versions) releases.set(item.id, item);
  }
  return { ...data, releases, families };
}

export function example([,left,right,feature,prefix]) {
  return {left, right, feature, prefix};
}

export function parseLink(db, hash) {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const state = example(db.examples[0]);
  for (const key of ['left', 'right']) if (db.releases.has(q.get(key))) state[key] = q.get(key);
  if (Object.hasOwn(db.features, q.get('feature'))) state.feature = q.get('feature');
  if (['1', '0'].includes(q.get('prefix'))) state.prefix = q.get('prefix') === '1';
  return state;
}

export function fragment({left, right, feature, prefix}) {
  return '#' + new URLSearchParams({left, right, feature, prefix: prefix ? '1' : '0'});
}

export function status(db, id, feature, prefix) {
  const {family, index} = db.releases.get(id);
  const position = v => db.releases.get(family + '-' + v).index;
  const rules = db.features[feature].support[family];
  const active = rules.filter(r =>
    index >= position(r.from) && (r.until === null || index < position(r.until))
  );
  const standard = active.find(r => !r.prefix);
  const prefixed = active.find(r => r.prefix);
  if (standard) return {kind:'standard', on:true, rule:standard};
  if (prefixed) return {kind:prefix ? 'prefixed' : 'disabled', on:prefix, rule:prefixed};
  return {kind:'absent', on:false, rule:null};
}

export function firstUse(db, family, feature, prefix) {
  return db.families.get(family).find(row => status(db, row.id, feature, prefix).on);
}

export function nearest(db, family, otherId) {
  const distance = row => Math.abs(Date.parse(row.date) - Date.parse(db.releases.get(otherId).date));
  return db.families.get(family).reduce((a,b) => distance(b) < distance(a) ? b : a);
}

export function comparison(db, state) {
  return Object.keys(db.features).map(prop => ({
    prop, left:status(db,state.left,prop,state.prefix), right:status(db,state.right,prop,state.prefix)
  }));
}

export function exportComparison(db, state) {
  const lines = [['mdn_edition','browser','version','released','property','allow_prefixes','result','matching_prefix','from_version','removed_in']];
  for (const row of comparison(db, state)) for (const side of ['left','right']) {
    const release = db.releases.get(state[side]);
    const { kind, rule } = row[side];
    lines.push([db.version,release.name,release.version,release.date,row.prop,state.prefix,kind,
      rule?.prefix ? rule.prefix + row.prop : '',rule?.from ?? '',rule?.until ?? '']);
  }
  return lines.map(line => line.map(value => '"' + String(value).replaceAll('"','""') + '"').join(',')).join('\r\n') + '\r\n';
}
