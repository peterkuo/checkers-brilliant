import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const E = req('../engine.js');
const B = req('../brilliant.js');
const AI = req('../ai.js');
const Classics = req('../classics.js');
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Zero residual parent checkers URL/slug across active runtime, config & tooling files', () => {
  const files = [
    'config.js', 'site.js', 'versions.js', 'sw.js', 'manifest.webmanifest',
    'sitemap.xml', '.webapp-kit', 'index.html', 'app.js', 'ai.js', 'brilliant.js',
    'tools/history.mjs', 'tools/directory-names.mjs', 'tools/verify.mjs',
    'docs/RIGHTS.md', '.github/workflows/verify.yml'
  ];
  for (const f of files) {
    const txt = read(f);
    assert.doesNotMatch(txt, /peterkuo\.github\.io\/checkers\/(?!brilliant)/i, `Parent URL found in ${f}`);
    assert.doesNotMatch(txt, /'\/checkers\/'|t=checkers&|archive:checkers:|"name":\s*"checkers"/i, `Parent slug found in ${f}`);
  }
  assert.match(read('versions.js'), /checkers-brilliant-/);
  assert.match(read('site.js'), /\/checkers-brilliant\//);
  assert.match(read('site.js'), /t=checkers-brilliant/);
});

test('CheckersBrilliant detects Forced-Capture Sacrifice Shot and Multi-Jump Crown', () => {
  const s21 = B.BRILLIANT_SETUPS.find(s => s.id === 'setup-two-for-one');
  const st1 = B.buildSetupState(E, s21);
  const mv1 = E.parsePDNMove(st1, '15-19');
  assert.ok(mv1, '15-19 should be legal in 2-for-1 shot');
  const tac1 = B.analyzeCheckersTactics(E, st1, mv1);
  assert.equal(tac1.forcedOppCapture, true, '15-19 should force opponent capture');
  assert.equal(tac1.isPitchSacrifice, true, '15-19 should be detected as forced-capture pitch sacrifice');

  const cls1 = B.classifyCandidate(E, st1, {
    move: mv1, pdn: '15-19', score: 160, winPct: 86, pv: [mv1]
  }, [
    { move: mv1, pdn: '15-19', score: 160, winPct: 86 },
    { move: null, pdn: '9-13', score: -20, winPct: 44 }
  ], { mode: 'prefer', ghostPlies: 4 });
  assert.equal(cls1.isBrilliant, true);
  assert.equal(cls1.badge, '!!');
  assert.equal(cls1.tag, 'sacrifice_shot_brilliant');

  const sTri = B.BRILLIANT_SETUPS.find(s => s.id === 'setup-triple-jump');
  const st2 = B.buildSetupState(E, sTri);
  const mv2 = E.parsePDNMove(st2, '14x23x30');
  assert.ok(mv2, '14x23x30 should be legal multi-jump');
  const tac2 = B.analyzeCheckersTactics(E, st2, mv2);
  assert.equal(tac2.isMultiJump, true, '14x23x30 should be detected as multi-jump');
});

test('CheckersBrilliant curated setups are all valid playing states with legal hint moves', () => {
  assert.ok(B.BRILLIANT_SETUPS.length >= 6);
  for (const s of B.BRILLIANT_SETUPS) {
    const st = B.buildSetupState(E, s);
    assert.ok(st, `${s.id} FEN should parse`);
    const legal = E.generateLegalMoves(st);
    assert.ok(legal.length > 0, `${s.id} should have legal moves`);
    if (s.hintMove) {
      const mv = E.parsePDNMove(st, s.hintMove);
      assert.ok(mv, `${s.id} hintMove ${s.hintMove} should be legal`);
    }
  }
});

test('CheckersAI evaluateMovesAsync returns annotated brilliant fields, ghostPath, and supports AI styles', async () => {
  const s21 = B.BRILLIANT_SETUPS.find(s => s.id === 'setup-two-for-one');
  const st = B.buildSetupState(E, s21);
  const res = await AI.evaluateMovesAsync(st, { profile: 'fast', brilliantMode: 'prefer', ghostPlies: 4 });
  assert.ok(res && Array.isArray(res.candidates) && res.candidates.length > 0);
  const top = res.candidates[0];
  assert.ok(top.brilliant && typeof top.brilliant.isBrilliant === 'boolean');
  assert.ok(Array.isArray(top.brilliant.ghostPath) && top.brilliant.ghostPath.length >= 2);

  const mvMag = AI.chooseMove(E.cloneState(st), 3, { aiStyle: 'magician' });
  const mvSpar = AI.chooseMove(E.cloneState(st), 3, { aiStyle: 'sparring' });
  assert.ok(mvMag && mvSpar);
});

test('CheckersClassics includes brilliant category and tagged brilliantPlies in bounds', () => {
  assert.ok(Classics.CATEGORIES.some(c => c.id === 'brilliant'));
  const brilGames = Classics.listGames('brilliant', '');
  assert.ok(brilGames.length >= 5);
  for (const g of brilGames) {
    for (const p of g.brilliantPlies) {
      assert.ok(p >= 1 && p <= g.moves.length, `${g.id} brilliantPly ${p} out of bounds`);
    }
  }
});
