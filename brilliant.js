'use strict';

// Checkers / English Draughts Brilliant Move Classifier, Multi-Ply Ghost-Piece + Jump-Arrow Preview,
// Tactical Tension Heuristic (for Sparring AI), Curated Brilliant Shots, and Collection.
const CheckersBrilliant = (() => {
  const COLLECTION_KEY = 'checkers-brilliant.collection';
  const AI_STYLES = ['normal', 'magician', 'sparring'];
  const EVAL_MODES = ['off', 'prefer', 'active', 'romantic'];

  function validAiStyle(v) {
    return AI_STYLES.includes(v) ? v : 'normal';
  }

  function validEvalMode(v) {
    return EVAL_MODES.includes(v) ? v : 'prefer';
  }

  // Analyze Checkers tactical motifs for `move` on `state`, optionally using a multi-ply PV.
  function analyzeCheckersTactics(E, state, move, pv = []) {
    const out = {
      capCount: move && move.captures ? move.captures.length : 0,
      isMultiJump: false,
      isPitchSacrifice: false,
      isCrownShot: false,
      forcedOppCapture: false,
      counterJumpCount: 0,
      promotesInPv: false
    };
    if (!state || !move) return out;

    out.isMultiJump = out.capCount >= 2;
    const after1 = E.applyMove(state, move);
    const oppMoves = E.generateLegalMoves(after1);
    if (oppMoves.length > 0 && oppMoves[0].captures && oppMoves[0].captures.length > 0) {
      out.forcedOppCapture = true;
      // Check if EVERY forced opponent capture still allows a bigger or crowning counter-jump!
      let minReplyJump = 99;
      let anyReplyCrown = false;
      for (const om of oppMoves) {
        const after2 = E.applyMove(after1, om);
        const myReplies = E.generateLegalMoves(after2);
        let bestJump = 0;
        for (const rm of myReplies) {
          const rc = rm.captures ? rm.captures.length : 0;
          if (rc > bestJump) bestJump = rc;
          if (rm.promote) anyReplyCrown = true;
        }
        if (bestJump < minReplyJump) minReplyJump = bestJump;
      }
      if (minReplyJump === 99) minReplyJump = 0;
      out.counterJumpCount = minReplyJump;
      const oppCap = oppMoves[0].captures.length;
      if (out.capCount === 0 && (minReplyJump >= oppCap + 1 || (minReplyJump >= 2) || (minReplyJump >= oppCap && anyReplyCrown))) {
        out.isPitchSacrifice = true;
      }
    }

    if (Array.isArray(pv) && pv.length >= 3) {
      const m2 = pv[1], m3 = pv[2];
      const c2 = m2 && m2.captures ? m2.captures.length : 0;
      const c3 = m3 && m3.captures ? m3.captures.length : 0;
      if (out.capCount === 0 && c2 >= 1 && c3 >= c2 + 1) {
        out.isPitchSacrifice = true;
        out.counterJumpCount = Math.max(out.counterJumpCount, c3);
      }
      if (m3 && m3.promote) out.promotesInPv = true;
    }

    out.isCrownShot = Boolean(move.promote || out.promotesInPv) && (out.isPitchSacrifice || out.isMultiJump || out.forcedOppCapture);
    return out;
  }

  // Build multi-ply ghost-piece preview along PV [move1, move2, ...].
  function buildGhostPath(E, state, pvMoves, maxPlies = 4, brilliantPlyIdx = 0) {
    const cap = Math.max(0, Math.min(4, Number(maxPlies) || 0));
    if (cap === 0 || !Array.isArray(pvMoves) || pvMoves.length === 0) return [];
    let sim = E.cloneState(state);
    const steps = [];
    for (let i = 0; i < pvMoves.length && steps.length < cap; i++) {
      const m = pvMoves[i];
      if (!m) break;
      const legal = E.generateLegalMoves(sim);
      const matched = legal.find(x => x.from === m.from && x.to === m.to && x.capMask === m.capMask)
        || legal.find(x => x.from === m.from && x.to === m.to);
      if (!matched) break;
      const piece = E.pieceAt(sim, matched.from);
      const isKing = piece === 'B' || piece === 'W' || !!matched.promote;
      steps.push({
        ply: steps.length + 1,
        from: matched.from,
        to: matched.to,
        path: Array.isArray(matched.path) ? matched.path.slice() : [matched.from, matched.to],
        captures: Array.isArray(matched.captures) ? matched.captures.slice() : [],
        side: sim.turn,
        isKing,
        promote: !!matched.promote,
        isBrilliant: steps.length === brilliantPlyIdx
      });
      sim = E.applyMove(sim, matched);
    }
    return steps;
  }

  // Classify a single candidate move for Checkers brilliance (!! / ◇ / ⚠).
  function classifyCandidate(E, state, cand, allCands, opts = {}) {
    const mode = validEvalMode(opts.mode || 'prefer');
    if (!cand || !cand.move) {
      return { isBrilliant: false, badge: '', tag: '', score: 0, ghostPath: [], tactics: null };
    }

    const best = allCands[0] || cand;
    const second = allCands.find(x => x.pdn !== cand.pdn) || null;
    const bestScore = Number.isFinite(best.score) ? best.score : 0;
    const candScore = Number.isFinite(cand.score) ? cand.score : 0;
    const scoreLoss = Math.max(0, bestScore - candScore);
    const winLoss = Math.max(0, (best.winPct || 50) - (cand.winPct || 50));
    const scoreGap = second ? (candScore - (Number.isFinite(second.score) ? second.score : 0)) : 0;
    const winGap = second ? ((cand.winPct || 50) - (second.winPct || 50)) : 0;
    const pv = Array.isArray(cand.pv) && cand.pv.length > 0 ? cand.pv : [cand.move];
    const tactics = cand.tactics || analyzeCheckersTactics(E, state, cand.move, pv);
    const ghostPlies = opts.ghostPlies === undefined ? 4 : opts.ghostPlies;

    const isTop = (cand.pdn === best.pdn) || (winLoss <= 2 && scoreLoss <= 18);

    let tag = '';
    let badge = '';
    let isBrilliant = false;
    let score = 0;

    if (isTop) {
      if (tactics.isPitchSacrifice && (cand.winPct >= 48 || scoreGap >= 35)) {
        tag = 'sacrifice_shot_brilliant';
        badge = '!!';
        isBrilliant = true;
        score = 99;
      } else if (tactics.isCrownShot && (cand.winPct >= 52 || scoreGap >= 45)) {
        tag = 'crown_shot_brilliant';
        badge = '!!';
        isBrilliant = true;
        score = 96;
      } else if (tactics.isMultiJump && (cand.winPct >= 52 || scoreGap >= 30 || allCands.length === 1)) {
        tag = 'multi_jump_brilliant';
        badge = '!!';
        isBrilliant = true;
        score = 94;
      } else if (scoreGap >= 110 || winGap >= 18) {
        tag = 'only_defense_brilliant';
        badge = '!!';
        isBrilliant = true;
        score = 91;
      }
    }

    // Active / Romantic setup modes (strict safety floor — never step into forced loss)
    if (!isBrilliant && (mode === 'active' || mode === 'romantic')) {
      const maxWinLoss = mode === 'romantic' ? 14 : 6;
      const throwsWin = (best.exactOutcome === 'win' && cand.exactOutcome !== 'win') || ((best.winPct || 50) >= 78 && (cand.winPct || 50) < 50);
      const deadLoss = cand.exactOutcome === 'loss' || (cand.winPct || 50) <= 15;
      const hasSpark = tactics.forcedOppCapture || tactics.isPitchSacrifice || tactics.isMultiJump || tactics.isCrownShot;

      if (!throwsWin && !deadLoss && winLoss <= maxWinLoss && hasSpark) {
        if (mode === 'romantic' && winLoss > 6) {
          tag = 'romantic_risk';
          badge = '⚠';
          score = 72 - winLoss;
        } else {
          tag = 'tactical_setup';
          badge = '◇';
          score = 80 - winLoss;
        }
      }
    }

    const showGhost = isBrilliant || badge === '◇' || badge === '⚠' || (cand.pdn === best.pdn && pv.length > 1);
    const ghostPath = showGhost ? buildGhostPath(E, state, pv, ghostPlies, 0) : [];

    return {
      isBrilliant,
      badge,
      tag,
      score: Math.round(score),
      winLoss: Math.round(winLoss),
      winGap: Math.round(winGap),
      ghostPath,
      tactics
    };
  }

  function rankCandidates(E, state, cands, opts = {}) {
    const mode = validEvalMode(opts.mode || 'prefer');
    if (!Array.isArray(cands) || cands.length === 0) return [];
    const bestPdn = cands[0].pdn;

    const enriched = cands.map(c => {
      const brilliant = mode === 'off'
        ? {
            isBrilliant: false,
            badge: '',
            tag: '',
            score: 0,
            ghostPath: c.pdn === bestPdn && Array.isArray(c.pv) && c.pv.length > 1
              ? buildGhostPath(E, state, c.pv, opts.ghostPlies === undefined ? 4 : opts.ghostPlies, -1)
              : [],
            tactics: null
          }
        : classifyCandidate(E, state, c, cands, opts);
      return { ...c, brilliant };
    });

    if (mode === 'off') {
      for (const c of enriched) c.isObjectiveBest = c.pdn === bestPdn;
      return enriched;
    }

    const ordered = enriched.slice().sort((a, b) => {
      const aPri = a.brilliant.isBrilliant ? 3 : (a.brilliant.badge === '◇' ? 2 : (a.brilliant.badge === '⚠' ? 1 : 0));
      const bPri = b.brilliant.isBrilliant ? 3 : (b.brilliant.badge === '◇' ? 2 : (b.brilliant.badge === '⚠' ? 1 : 0));
      if (mode === 'prefer') {
        if ((aPri === 3) !== (bPri === 3)) return bPri - aPri;
      } else if (mode === 'active' || mode === 'romantic') {
        if (aPri !== bPri) return bPri - aPri;
      }
      return (b.score || 0) - (a.score || 0);
    });

    for (const c of ordered) c.isObjectiveBest = c.pdn === bestPdn;
    return ordered;
  }

  // Tactical tension heuristic for Sparring AI (favors positions with live pitch / capture shots)
  function tacticalTension(E, state) {
    const legal = E.generateLegalMoves(state);
    let score = 0;
    for (const m of legal) {
      if (m.captures && m.captures.length > 0) score += 6 * m.captures.length;
      else {
        const next = E.applyMove(state, m);
        const opp = E.generateLegalMoves(next);
        if (opp.length > 0 && opp[0].captures && opp[0].captures.length > 0) score += 4;
      }
    }
    return score;
  }

  // Curated Iconic Checkers Sacrifice Shots (inside Endgame Setup bar)
  const BRILLIANT_SETUPS = [
    {
      id: 'setup-two-for-one',
      fen: 'B:W22,23,24,29,31:B6,7,8,10,11,12,15',
      hintMove: '15-19',
      title: {
        en: '!! Classic 2-for-1 Pitch Shot (15-19)',
        'zh-TW': '!! 經典一換二棄子打擊（15-19）',
        'zh-CN': '!! 经典一换二弃子打击（15-19）',
        ja: '!! 王道2対1捨て駒ショット（15-19）'
      }
    },
    {
      id: 'setup-king-reversal',
      fen: 'B:W18,22,23,31:B10,15,K27',
      hintMove: '15-19',
      title: {
        en: '!! King Reversal Double Jump (15-19)',
        'zh-TW': '!! 王的回馬槍棄子連跳（15-19）',
        'zh-CN': '!! 王的回马枪弃子连跳（15-19）',
        ja: '!! キング逆走2連跳び（15-19）'
      }
    },
    {
      id: 'setup-triple-jump',
      fen: 'B:W11,18,22,26,27:B2,3,6,14',
      hintMove: '14x23x30',
      title: {
        en: '!! Triple Jump to King Row (14x23x30)',
        'zh-TW': '!! 連跳直搗底線升王（14x23x30）',
        'zh-CN': '!! 连跳直捣底线升王（14x23x30）',
        ja: '!! キングライン直撃連跳び（14x23x30）'
      }
    },
    {
      id: 'setup-back-rank-breach',
      fen: 'B:W22,26,29,31:B13,14,18,19',
      hintMove: '18x25',
      title: {
        en: '!! Back-Rank Breakthrough (18x25)',
        'zh-TW': '!! 棄子破底強行升王（18x25）',
        'zh-CN': '!! 弃子破底强行升王（18x25）',
        ja: '!! バックランク突破昇格（18x25）'
      }
    },
    {
      id: 'setup-first-position',
      fen: 'B:W28,K32:BK18,K22',
      hintMove: '22-26',
      title: {
        en: '!! Payne First Position Lock (22-26)',
        'zh-TW': '!! 佩恩第一殘局鎖死（22-26）',
        'zh-CN': '!! 佩恩第一残局锁死（22-26）',
        ja: '!! ペイン第一終盤ロック（22-26）'
      }
    },
    {
      id: 'setup-breeches-trap',
      fen: 'B:W22,23,27,30,31:B5,6,10,15',
      hintMove: '15-19',
      title: {
        en: '!! Center Pitch & Counter-Sweep (15-19)',
        'zh-TW': '!! 中路送吃反掃雙殺（15-19）',
        'zh-CN': '!! 中路送吃反扫双杀（15-19）',
        ja: '!! 中央捨て駒カウンター（15-19）'
      }
    }
  ];

  function buildSetupState(E, setup) {
    return E.fromFEN(setup.fen);
  }

  // Persistence for user's brilliant-move collection (isolated cleanly for history archives)
  function loadCollection() {
    try {
      const raw = localStorage.getItem(COLLECTION_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCollectionEntry(entry) {
    try {
      const list = loadCollection();
      const key = `${entry.pdn || ''}|${entry.tag || ''}`;
      if (!list.some(x => `${x.pdn || ''}|${x.tag || ''}` === key)) {
        list.unshift({ ...entry, ts: Date.now() });
        if (list.length > 50) list.length = 50;
        localStorage.setItem(COLLECTION_KEY, JSON.stringify(list));
      }
      return list.length;
    } catch {
      return 0;
    }
  }

  return {
    AI_STYLES,
    EVAL_MODES,
    BRILLIANT_SETUPS,
    validAiStyle,
    validEvalMode,
    analyzeCheckersTactics,
    buildGhostPath,
    classifyCandidate,
    rankCandidates,
    tacticalTension,
    buildSetupState,
    loadCollection,
    saveCollectionEntry
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = CheckersBrilliant;
