import {
  AnalysisResult,
  ConfidenceLevel,
  LeagueProfile,
  MarketValueCheck,
  MatchOddsInput,
  ScorelineProbability,
  ThresholdGateResult,
  VerdictType,
} from '../types/football';

const MAX_GOALS = 8;
const TYPICAL_TWO_WAY_SUM = 1.06;
const TYPICAL_THREE_WAY_SUM = 1.065;

export function parseItalianDecimal(value: string): number {
  if (!value || !value.trim()) return NaN;
  const normalized = value.trim().replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function poissonPmf(k: number, lambda: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return (Math.exp(-lambda) * Math.pow(lambda, k)) / factorial(k);
}

function dixonColesTau(
  i: number,
  j: number,
  lambdaH: number,
  lambdaA: number,
  rho: number
): number {
  if (i === 0 && j === 0) return Math.max(0.05, 1 - lambdaH * lambdaA * rho);
  if (i === 0 && j === 1) return Math.max(0.05, 1 + lambdaH * rho);
  if (i === 1 && j === 0) return Math.max(0.05, 1 + lambdaA * rho);
  if (i === 1 && j === 1) return Math.max(0.05, 1 - rho);
  return 1;
}

function buildScoreMatrix(
  lambdaH: number,
  lambdaA: number,
  rho: number
): number[][] {
  const matrix: number[][] = [];
  let totalSum = 0;

  for (let i = 0; i <= MAX_GOALS; i++) {
    const row: number[] = [];
    const pH = poissonPmf(i, lambdaH);
    for (let j = 0; j <= MAX_GOALS; j++) {
      const pA = poissonPmf(j, lambdaA);
      const tau = dixonColesTau(i, j, lambdaH, lambdaA, rho);
      const cell = pH * pA * tau;
      row.push(cell);
      totalSum += cell;
    }
    matrix.push(row);
  }

  if (totalSum > 0) {
    for (let i = 0; i <= MAX_GOALS; i++) {
      for (let j = 0; j <= MAX_GOALS; j++) {
        matrix[i][j] /= totalSum;
      }
    }
  }

  return matrix;
}

function summarizeMatrix(matrix: number[][]) {
  let pHome = 0;
  let pDraw = 0;
  let pAway = 0;
  let pOver25 = 0;
  let pOver15 = 0;
  let pBtts = 0;
  let pHomeScores = 0;
  let pAwayScores = 0;

  for (let i = 0; i <= MAX_GOALS; i++) {
    for (let j = 0; j <= MAX_GOALS; j++) {
      const p = matrix[i][j];
      if (i > j) pHome += p;
      else if (i === j) pDraw += p;
      else pAway += p;

      if (i + j >= 3) pOver25 += p;
      if (i + j >= 2) pOver15 += p;
      if (i >= 1 && j >= 1) pBtts += p;
      if (i >= 1) pHomeScores += p;
      if (j >= 1) pAwayScores += p;
    }
  }

  return {
    pHome,
    pDraw,
    pAway,
    pOver25,
    pOver15,
    pBtts,
    pHomeScores,
    pAwayScores,
    pZeroZero: matrix[0][0],
  };
}

function estimateTotalLambdaFromOver25(targetOver25: number): number {
  let low = 0.4;
  let high = 6.5;
  for (let iter = 0; iter < 30; iter++) {
    const mid = (low + high) / 2;
    const under25 = Math.exp(-mid) * (1 + mid + (mid * mid) / 2);
    const over25 = 1 - under25;
    if (over25 < targetOver25) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function estimateTotalLambdaFromOver15(targetOver15: number): number {
  let low = 0.25;
  let high = 6.0;
  for (let iter = 0; iter < 30; iter++) {
    const mid = (low + high) / 2;
    const under15 = Math.exp(-mid) * (1 + mid);
    const over15 = 1 - under15;
    if (over15 < targetOver15) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function solveTeamLambdas(
  pHomeTarget: number,
  pDrawTarget: number,
  pAwayTarget: number,
  pOver25Target: number | null,
  pOver15Target: number | null,
  fallbackTotalLambda: number,
  rho: number
): { lambdaH: number; lambdaA: number; matrix: number[][] } {
  let initTotal = fallbackTotalLambda;
  if (pOver25Target !== null) {
    initTotal = estimateTotalLambdaFromOver25(pOver25Target);
  } else if (pOver15Target !== null) {
    initTotal = estimateTotalLambdaFromOver15(pOver15Target);
  }

  const homeShareInit = clamp(pHomeTarget + pDrawTarget * 0.5, 0.15, 0.85);
  let lambdaH = Math.max(0.2, initTotal * homeShareInit);
  let lambdaA = Math.max(0.2, initTotal * (1 - homeShareInit));

  const loss = (lh: number, la: number): number => {
    const m = buildScoreMatrix(lh, la, rho);
    const s = summarizeMatrix(m);
    let err =
      2.2 * Math.pow(s.pHome - pHomeTarget, 2) +
      1.6 * Math.pow(s.pDraw - pDrawTarget, 2) +
      2.2 * Math.pow(s.pAway - pAwayTarget, 2);

    if (pOver25Target !== null) {
      err += 2.6 * Math.pow(s.pOver25 - pOver25Target, 2);
    }
    if (pOver15Target !== null) {
      err += 2.0 * Math.pow(s.pOver15 - pOver15Target, 2);
    }
    if (pOver25Target === null && pOver15Target === null) {
      err += 0.45 * Math.pow(lh + la - fallbackTotalLambda, 2);
    }
    return err;
  };

  let bestLoss = loss(lambdaH, lambdaA);
  let step = 0.35;

  for (let iter = 0; iter < 36; iter++) {
    let improved = false;
    const candidates: [number, number][] = [
      [lambdaH + step, lambdaA],
      [lambdaH - step, lambdaA],
      [lambdaH, lambdaA + step],
      [lambdaH, lambdaA - step],
      [lambdaH + step * 0.7, lambdaA - step * 0.7],
      [lambdaH - step * 0.7, lambdaA + step * 0.7],
      [lambdaH + step * 0.7, lambdaA + step * 0.7],
      [lambdaH - step * 0.7, lambdaA - step * 0.7],
    ];

    for (const [cH, cA] of candidates) {
      if (cH < 0.15 || cA < 0.15 || cH > 4.8 || cA > 4.8) continue;
      const cLoss = loss(cH, cA);
      if (cLoss < bestLoss) {
        bestLoss = cLoss;
        lambdaH = cH;
        lambdaA = cA;
        improved = true;
      }
    }

    if (!improved) {
      step *= 0.65;
    }
  }

  return {
    lambdaH,
    lambdaA,
    matrix: buildScoreMatrix(lambdaH, lambdaA, rho),
  };
}

export function validateOddsInput(input: MatchOddsInput): string | null {
  const fields: Array<[string, string]> = [
    ['Quota 1', input.homeOdds],
    ['Quota X', input.drawOdds],
    ['Quota 2', input.awayOdds],
    ['Over 2.5', input.over25Odds],
    ['Under 2.5', input.under25Odds],
    ['Over 1.5', input.over15Odds],
    ['Under 1.5', input.under15Odds],
    ['Bookmaker GOL', input.bttsYesOdds],
    ['Bookmaker NOGOL', input.bttsNoOdds],
  ];

  for (const [label, raw] of fields) {
    if (!raw || !raw.trim()) continue;
    const val = parseItalianDecimal(raw);
    if (Number.isNaN(val) || val <= 1.01) {
      return `${label} deve essere una quota decimale valida maggiore di 1.01.`;
    }
  }

  const h = parseItalianDecimal(input.homeOdds);
  const d = parseItalianDecimal(input.drawOdds);
  const a = parseItalianDecimal(input.awayOdds);
  if (!Number.isNaN(h) && !Number.isNaN(d) && !Number.isNaN(a)) {
    const sum1x2 = 1 / h + 1 / d + 1 / a;
    if (sum1x2 < 0.9 || sum1x2 > 1.45) {
      return 'Le quote 1X2 inserite risultano incoerenti (somma probabilità implicite fuori scala).';
    }
  }

  const o25 = parseItalianDecimal(input.over25Odds);
  const u25 = parseItalianDecimal(input.under25Odds);
  if (!Number.isNaN(o25) && !Number.isNaN(u25)) {
    const sumOU = 1 / o25 + 1 / u25;
    if (sumOU < 0.92 || sumOU > 1.35) {
      return 'Le quote Over/Under 2.5 inserite risultano incoerenti.';
    }
  }

  const o15 = parseItalianDecimal(input.over15Odds);
  const u15 = parseItalianDecimal(input.under15Odds);
  if (!Number.isNaN(o15) && !Number.isNaN(u15)) {
    const sumOU15 = 1 / o15 + 1 / u15;
    if (sumOU15 < 0.92 || sumOU15 > 1.35) {
      return 'Le quote Over/Under 1.5 inserite risultano incoerenti.';
    }
  }

  return null;
}

export function analyzeMatchOdds(
  league: LeagueProfile,
  input: MatchOddsInput
): AnalysisResult {
  const h = parseItalianDecimal(input.homeOdds);
  const d = parseItalianDecimal(input.drawOdds);
  const a = parseItalianDecimal(input.awayOdds);
  const o25 = parseItalianDecimal(input.over25Odds);
  const u25 = parseItalianDecimal(input.under25Odds);
  const o15 = parseItalianDecimal(input.over15Odds);
  const u15 = parseItalianDecimal(input.under15Odds);
  const bYes = parseItalianDecimal(input.bttsYesOdds);
  const bNo = parseItalianDecimal(input.bttsNoOdds);

  const hasH = !Number.isNaN(h);
  const hasD = !Number.isNaN(d);
  const hasA = !Number.isNaN(a);
  const hasO25 = !Number.isNaN(o25);
  const hasU25 = !Number.isNaN(u25);
  const hasO15 = !Number.isNaN(o15);
  const hasU15 = !Number.isNaN(u15);
  const hasBYes = !Number.isNaN(bYes);
  const hasBNo = !Number.isNaN(bNo);

  // 1. Estimate or de-vig 1X2 probabilities
  let pHome: number;
  let pDraw: number;
  let pAway: number;
  let margin1X2: number | null = null;
  const leagueDrawBase = clamp(league.drawRate / 100, 0.16, 0.34);

  if (hasH && hasD && hasA) {
    const r1 = 1 / h;
    const rX = 1 / d;
    const r2 = 1 / a;
    const sum = r1 + rX + r2;
    pHome = r1 / sum;
    pDraw = rX / sum;
    pAway = r2 / sum;
    margin1X2 = (sum - 1) * 100;
  } else if (hasH && hasA) {
    const r1 = 1 / h;
    const r2 = 1 / a;
    const rX = leagueDrawBase * TYPICAL_THREE_WAY_SUM;
    const sum = r1 + rX + r2;
    pHome = r1 / sum;
    pDraw = rX / sum;
    pAway = r2 / sum;
  } else if (hasH) {
    pHome = clamp(1 / h / TYPICAL_THREE_WAY_SUM, 0.08, 0.86);
    pDraw = hasD
      ? clamp(1 / d / TYPICAL_THREE_WAY_SUM, 0.08, 0.42)
      : clamp(leagueDrawBase * (1 - Math.abs(pHome - 0.4) * 0.45), 0.12, 0.35);
    pAway = Math.max(0.05, 1 - pHome - pDraw);
    const s = pHome + pDraw + pAway;
    pHome /= s;
    pDraw /= s;
    pAway /= s;
  } else if (hasA) {
    pAway = clamp(1 / a / TYPICAL_THREE_WAY_SUM, 0.08, 0.86);
    pDraw = hasD
      ? clamp(1 / d / TYPICAL_THREE_WAY_SUM, 0.08, 0.42)
      : clamp(leagueDrawBase * (1 - Math.abs(pAway - 0.4) * 0.45), 0.12, 0.35);
    pHome = Math.max(0.05, 1 - pAway - pDraw);
    const s = pHome + pDraw + pAway;
    pHome /= s;
    pDraw /= s;
    pAway /= s;
  } else if (hasD) {
    pDraw = clamp(1 / d / TYPICAL_THREE_WAY_SUM, 0.12, 0.45);
    const rem = 1 - pDraw;
    pHome = rem * 0.56;
    pAway = rem * 0.44;
  } else {
    pDraw = leagueDrawBase;
    const rem = 1 - pDraw;
    pHome = rem * 0.56;
    pAway = rem * 0.44;
  }

  // 2. Estimate or de-vig Over/Under 2.5
  let pOver25Target: number | null = null;
  let marginOU25: number | null = null;
  if (hasO25 && hasU25) {
    const rO = 1 / o25;
    const rU = 1 / u25;
    const sum = rO + rU;
    pOver25Target = rO / sum;
    marginOU25 = (sum - 1) * 100;
  } else if (hasO25) {
    pOver25Target = clamp(1 / o25 / TYPICAL_TWO_WAY_SUM, 0.08, 0.92);
  } else if (hasU25) {
    pOver25Target = clamp(1 - 1 / u25 / TYPICAL_TWO_WAY_SUM, 0.08, 0.92);
  }

  // 3. Estimate or de-vig Over/Under 1.5
  let pOver15Target: number | null = null;
  if (hasO15 && hasU15) {
    const rO = 1 / o15;
    const rU = 1 / u15;
    pOver15Target = rO / (rO + rU);
  } else if (hasO15) {
    pOver15Target = clamp(1 / o15 / TYPICAL_TWO_WAY_SUM, 0.25, 0.96);
  } else if (hasU15) {
    pOver15Target = clamp(1 - 1 / u15 / TYPICAL_TWO_WAY_SUM, 0.25, 0.96);
  }

  // Fallback total lambda from league average if no Over/Under odds provided
  const imbalance = Math.abs(pHome - pAway);
  const fallbackTotalLambda = league.avgGoals + imbalance * 0.15;

  const { lambdaH, lambdaA, matrix } = solveTeamLambdas(
    pHome,
    pDraw,
    pAway,
    pOver25Target,
    pOver15Target,
    fallbackTotalLambda,
    league.dixonColesRho
  );

  const summary = summarizeMatrix(matrix);
  const rawPoissonBttsProb = summary.pBtts * 100;

  // Determine effective Over 2.5 odds (actual or model-implied)
  const effectiveOver25Prob =
    pOver25Target !== null ? pOver25Target : summary.pOver25;
  const effectiveOver25Odds = hasO25
    ? o25
    : 1 / clamp(effectiveOver25Prob * 1.03, 0.08, 0.92);

  // Market value check & optional BTTS blending if only BTTS odds provided
  let marketValue: MarketValueCheck | null = null;
  let bookGolImpliedForBlend: number | null = null;
  if (hasBYes && hasBNo) {
    const rYes = 1 / bYes;
    const rNo = 1 / bNo;
    const sumB = rYes + rNo;
    bookGolImpliedForBlend = (rYes / sumB) * 100;
  } else if (hasBYes) {
    bookGolImpliedForBlend = clamp((1 / bYes / TYPICAL_TWO_WAY_SUM) * 100, 10, 90);
  } else if (hasBNo) {
    bookGolImpliedForBlend = clamp(
      (1 - 1 / bNo / TYPICAL_TWO_WAY_SUM) * 100,
      10,
      90
    );
  }

  // Bayesian league prior calibration
  const hasAnyGoalMarket =
    pOver25Target !== null || pOver15Target !== null;
  const hasAny1X2Market = hasH || hasD || hasA;

  let baseBttsSignal = rawPoissonBttsProb;
  if (!hasAnyGoalMarket && !hasAny1X2Market && bookGolImpliedForBlend !== null) {
    baseBttsSignal = bookGolImpliedForBlend;
  }

  const extremity = Math.min(1, Math.abs(baseBttsSignal - 50) / 35);
  const effectiveWeight = league.leaguePriorWeight * (1 - 0.45 * extremity);
  const calibratedBttsProb = clamp(
    baseBttsSignal * (1 - effectiveWeight) +
      league.historicalBtts * effectiveWeight,
    6,
    94
  );
  const calibratedNoBttsProb = 100 - calibratedBttsProb;

  if (hasBYes || hasBNo) {
    const bookGolProb =
      bookGolImpliedForBlend ?? calibratedBttsProb;
    const bookNoGolProb = 100 - bookGolProb;
    const evGol = hasBYes
      ? ((calibratedBttsProb / 100) * bYes - 1) * 100
      : 0;
    const evNoGol = hasBNo
      ? ((calibratedNoBttsProb / 100) * bNo - 1) * 100
      : 0;

    let rec: MarketValueCheck['recommendedValueSide'] = 'NESSUN VALORE';
    if (hasBYes && evGol >= 3.0 && (!hasBNo || evGol >= evNoGol)) {
      rec = 'GOL';
    } else if (hasBNo && evNoGol >= 3.0 && (!hasBYes || evNoGol > evGol)) {
      rec = 'NOGOL';
    }

    marketValue = {
      bookmakerGolProb: bookGolProb,
      bookmakerNoGolProb: bookNoGolProb,
      marginBtts:
        hasBYes && hasBNo ? (1 / bYes + 1 / bNo - 1) * 100 : 6.0,
      evGolPercent: evGol,
      evNoGolPercent: evNoGol,
      recommendedValueSide: rec,
    };
  }

  const underdogLambda = Math.min(lambdaH, lambdaA);
  const favImpliedPct = Math.max(pHome, pAway) * 100;
  const { thresholds } = league;

  const deltaFromThreshold = calibratedBttsProb - thresholds.bttsGolThreshold;
  const verdict: VerdictType = deltaFromThreshold >= 0 ? 'GOL' : 'NOGOL';

  const gates: ThresholdGateResult[] = [
    {
      id: 'prob-threshold',
      title: '1. Probabilità Calibrata vs Soglia Lega',
      actualLabel: `${calibratedBttsProb.toFixed(1)}%`,
      thresholdLabel: `≥ ${thresholds.bttsGolThreshold.toFixed(1)}%`,
      passedForGol: calibratedBttsProb >= thresholds.bttsGolThreshold,
      impactNote:
        calibratedBttsProb >= thresholds.bttsGolThreshold
          ? `Supera la soglia di ${league.league} (+${deltaFromThreshold.toFixed(1)} pp).`
          : `Sotto la soglia di ${league.league} (${deltaFromThreshold.toFixed(1)} pp).`,
    },
    {
      id: 'over25-gate',
      title: hasO25
        ? '2. Quota Over 2.5 Inserita'
        : '2. Quota Over 2.5 Stimata',
      actualLabel: effectiveOver25Odds.toFixed(2),
      thresholdLabel: `≤ ${thresholds.maxOver25ForGol.toFixed(2)}`,
      passedForGol: effectiveOver25Odds <= thresholds.maxOver25ForGol,
      impactNote:
        effectiveOver25Odds <= thresholds.maxOver25ForGol
          ? 'Volume gol atteso compatibile con partita aperta.'
          : effectiveOver25Odds >= thresholds.minOver25ForNoGol
            ? `Quota ≥ ${thresholds.minOver25ForNoGol.toFixed(2)}: forte pressione verso NOGOL.`
            : 'Fascia intermedia del campionato.',
    },
    {
      id: 'balance-gate',
      title: '3. Equilibrio 1X2 (Rischio Dominio)',
      actualLabel: `${favImpliedPct.toFixed(1)}%`,
      thresholdLabel: `≤ ${thresholds.maxFavImpliedForGol.toFixed(1)}%`,
      passedForGol: favImpliedPct <= thresholds.maxFavImpliedForGol,
      impactNote:
        favImpliedPct <= thresholds.maxFavImpliedForGol
          ? 'Match sufficientemente equilibrato per evitare 2-0 / 3-0 a senso unico.'
          : 'Favorita troppo netta per questa lega: aumenta il rischio clean sheet.',
    },
    {
      id: 'underdog-lambda',
      title: '4. Gol Attesi Sfavorita (λ min)',
      actualLabel: `${underdogLambda.toFixed(2)} gol`,
      thresholdLabel: `≥ ${thresholds.minUnderdogLambda.toFixed(2)} gol`,
      passedForGol: underdogLambda >= thresholds.minUnderdogLambda,
      impactNote:
        underdogLambda >= thresholds.minUnderdogLambda
          ? 'La sfavorita conserva una produzione offensiva adeguata a segnare almeno 1 rete.'
          : 'Produzione offensiva della sfavorita insufficiente rispetto allo standard della lega.',
    },
  ];

  const gatesPassedCount = gates.filter((g) => g.passedForGol).length;

  let confidence: ConfidenceLevel = 'Media';
  const absDelta = Math.abs(deltaFromThreshold);
  if (absDelta < 2.5) {
    confidence = 'Bordo Soglia';
  } else if (
    absDelta >= 5.5 &&
    ((verdict === 'GOL' && gatesPassedCount >= 3) ||
      (verdict === 'NOGOL' && gatesPassedCount <= 1))
  ) {
    confidence = 'Alta';
  }

  const allScores: ScorelineProbability[] = [];
  for (let i = 0; i <= 5; i++) {
    for (let j = 0; j <= 5; j++) {
      allScores.push({
        homeGoals: i,
        awayGoals: j,
        probability: matrix[i][j] * 100,
        isBtts: i >= 1 && j >= 1,
      });
    }
  }
  allScores.sort((x, y) => y.probability - x.probability);
  const topScores = allScores.slice(0, 6);

  // Build transparent label of which optional odds were provided
  const parts: string[] = [];
  if (hasH || hasD || hasA) {
    const sub = [hasH ? '1' : '', hasD ? 'X' : '', hasA ? '2' : '']
      .filter(Boolean)
      .join('/');
    parts.push(`1X2 (${sub})`);
  }
  if (hasO25 || hasU25) {
    parts.push(
      hasO25 && hasU25 ? 'U/O 2.5' : hasO25 ? 'Over 2.5' : 'Under 2.5'
    );
  }
  if (hasO15 || hasU15) {
    parts.push(
      hasO15 && hasU15 ? 'U/O 1.5' : hasO15 ? 'Over 1.5' : 'Under 1.5'
    );
  }
  if (hasBYes || hasBNo) {
    parts.push('BTTS Bookmaker');
  }
  const usedInputsLabel =
    parts.length > 0
      ? `Quote usate: ${parts.join(' + ')}`
      : `Profilo storico base ${league.league} (nessuna quota inserita)`;

  const summaryReason =
    verdict === 'GOL'
      ? `In ${league.league} (${league.country}), la stima probabilistica calibrata raggiunge il ${calibratedBttsProb.toFixed(1)}% (soglia torneo ${thresholds.bttsGolThreshold.toFixed(1)}%). Entrambe le squadre superano il minimo offensivo atteso (${underdogLambda.toFixed(2)} λ sfavorita).`
      : `In ${league.league} (${league.country}), il profilo del campionato (${league.historicalBtts.toFixed(1)}% BTTS) combinato ai parametri della gara fissa il GOL al ${calibratedBttsProb.toFixed(1)}%, sotto la soglia richiesta (${thresholds.bttsGolThreshold.toFixed(1)}%). Prevale lo scenario NOGOL (${calibratedNoBttsProb.toFixed(1)}%).`;

  return {
    league,
    verdict,
    confidence,
    usedInputsLabel,
    calibratedBttsProb,
    calibratedNoBttsProb,
    rawPoissonBttsProb,
    deltaFromThreshold,
    fairGolOdds: 100 / calibratedBttsProb,
    fairNoGolOdds: 100 / calibratedNoBttsProb,
    margin1X2,
    marginOU25,
    estimatedOver25Odds: effectiveOver25Odds,
    impliedProbs: {
      home: pHome * 100,
      draw: pDraw * 100,
      away: pAway * 100,
      over25: effectiveOver25Prob * 100,
      under25: (1 - effectiveOver25Prob) * 100,
    },
    expectedGoals: {
      homeLambda: lambdaH,
      awayLambda: lambdaA,
      totalLambda: lambdaH + lambdaA,
      homeToScoreProb: summary.pHomeScores * 100,
      awayToScoreProb: summary.pAwayScores * 100,
      zeroZeroProb: summary.pZeroZero * 100,
      underdogLambda,
    },
    gates,
    gatesPassedCount,
    topScores,
    scoreMatrix: matrix,
    marketValue,
    summaryReason,
  };
}
