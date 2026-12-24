import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildIndex, status, example, parseLink, fragment, comparison, exportComparison, nearest, firstUse} from '../web/model.mjs';

const raw = JSON.parse(readFileSync(new URL('../web/data/compat.json', import.meta.url)));
const db = buildIndex(raw);
test('default lesson and all examples round-trip, including disabling prefixes', () => {
  for (const row of db.examples) {
    const item=example(row);
    assert.deepEqual(parseLink(db,fragment(item)),item);
    assert.ok(db.releases.has(item.left) && db.releases.has(item.right));
    assert.ok(db.features[item.feature]);
  }
  assert.equal(fragment(example(db.examples[0])), '#left=firefox-3&right=ie-8&feature=border-radius&prefix=1');
  assert.deepEqual(parseLink(db, '#left=constructor&right=ie-10.0&feature=__proto__&prefix=false'), example(db.examples[0]));
});

test('standard form wins, fallback depends on prefix setting', () => {
  const s = (id,allow) => status(db,id,'border-radius',allow);
  assert.equal(s('firefox-3',false).kind,'disabled');
  assert.equal(s('firefox-3',true).rule.prefix,'-moz-');
  assert.equal(s('firefox-4',true).kind,'standard');
  assert.equal(s('ie-8',true).on,false);
  assert.equal(s('ie-9',false).on,true);
  assert.equal(firstUse(db,'firefox','border-radius',true).version,'1');
  assert.equal(firstUse(db,'firefox','border-radius',false).version,'4');
  assert.equal(firstUse(db,'ie','rotate',true),undefined);
});

test('removals stop at the named index, later introductions restore support',()=>{
  for (const [version, expected] of [['12.1','standard'],['15','prefixed'],['23','standard']]) {
    assert.equal(status(db,'opera-'+version,'transform',true).kind,expected);
  }
  assert.equal(status(db,'opera-15','transform',false).on,false);
});

test('an extra release and property participate without altering the starter data',()=>{
  const copy=structuredClone(raw);
  copy.browsers.firefox.versions.push(['500','2099-01-01',500]);
  copy.features.extra = structuredClone(raw.features['border-radius']);
  const extended=buildIndex(copy);
  const item={left:'firefox-500',right:'ie-8',feature:'extra',prefix:true};
  assert.deepEqual(parseLink(extended,fragment(item)),item);
  assert.equal(comparison(extended,item).length,Object.keys(raw.features).length+1);
  assert.equal(status(extended,item.left,item.feature,false).on,true);
  assert.equal(nearest(extended,'firefox',item.left).id,item.left);
  assert.equal(exportComparison(extended,item).trim().split('\n').length,1+2*Object.keys(copy.features).length);
});

test('every release can be combined with every featured property',()=>{
  for (const [id,r] of db.releases) {
    assert.ok(Number.isFinite(Date.parse(r.date)));
    for (const feature of Object.keys(db.features)) {
      const a = status(db,id,feature,true);
      const b = status(db,id,feature,false);
      assert.equal(b.on, a.kind === 'standard');
      if (a.on) assert.ok(a.rule);
    }
  }
});
