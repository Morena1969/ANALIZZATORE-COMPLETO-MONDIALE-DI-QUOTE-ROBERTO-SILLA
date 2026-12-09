export type MacroRegion =
  | 'Europa Top'
  | 'Europa'
  | 'Americhe'
  | 'Africa'
  | 'Asia & Oceania';

export type TacticalProfile =
  | 'Offensiva Aperta'
  | 'Equilibrata'
  | 'Tattica / Chiusa'
  | 'Fattore Casa Forte';

export interface LeagueThresholds {
  /** Soglia minima di probabilità calibrata (%) per emettere verdetto GOL */
  bttsGolThreshold: number;
  /** Quota massima consigliata dell'Over 2.5 affinché la partita resti idonea al GOL */
  maxOver25ForGol: number;
  /** Quota minima dell'Over 2.5 oltre la quale il modello spinge verso NOGOL */
  minOver25ForNoGol: number;
  /** Probabilità implicita massima (%) della squadra favorita oltre cui cresce il rischio 2-0 / 3-0 NoGol */
  maxFavImpliedForGol: number;
  /** Gol attesi minimi (lambda) della squadra sfavorita per sostenere il GOL */
  minUnderdogLambda: number;
}

export interface SampleMatch {
  label: string;
  homeOdds: number;
  drawOdds: number;
  awayOdds: number;
  over25Odds: number;
  under25Odds: number;
  over15Odds?: number;
  under15Odds?: number;
  bttsYesOdds?: number;
  bttsNoOdds?: number;
}

export interface LeagueProfile {
  id: string;
  country: string;
  countryCode: string;
  league: string;
  tier: number;
  tierLabel: string;
  region: MacroRegion;
  profile: TacticalProfile;
  /** Media gol totali per partita nel campionato */
  avgGoals: number;
  /** Percentuale storica di partite finite GOL (BTTS) nel campionato */
  historicalBtts: number;
  /** Percentuale storica di pareggi */
  drawRate: number;
  /** Parametro di correlazione Dixon-Coles per risultati bassi (0-0, 1-0, 0-1, 1-1) */
  dixonColesRho: number;
  /** Peso del prior statistico di lega rispetto al puro Poisson delle quote (0.10 - 0.32) */
  leaguePriorWeight: number;
  /** Fattore di asimmetria casa tipico del campionato */
  homeBiasNote: string;
  thresholds: LeagueThresholds;
  sampleMatch: SampleMatch;
}

export interface MatchOddsInput {
  matchName: string;
  homeOdds: string;
  drawOdds: string;
  awayOdds: string;
  over25Odds: string;
  under25Odds: string;
  over15Odds: string;
  under15Odds: string;
  bttsYesOdds: string;
  bttsNoOdds: string;
}

export interface ScorelineProbability {
  homeGoals: number;
  awayGoals: number;
  probability: number;
  isBtts: boolean;
}

export interface ThresholdGateResult {
  id: string;
  title: string;
  actualLabel: string;
  thresholdLabel: string;
  passedForGol: boolean;
  impactNote: string;
}

export interface MarketValueCheck {
  bookmakerGolProb: number;
  bookmakerNoGolProb: number;
  marginBtts: number;
  evGolPercent: number;
  evNoGolPercent: number;
  recommendedValueSide: 'GOL' | 'NOGOL' | 'NESSUN VALORE';
}

export type VerdictType = 'GOL' | 'NOGOL';
export type ConfidenceLevel = 'Alta' | 'Media' | 'Bordo Soglia';

export interface AnalysisResult {
  league: LeagueProfile;
  verdict: VerdictType;
  confidence: ConfidenceLevel;
  usedInputsLabel: string;
  /** Probabilità finale calibrata GOL (0-100) */
  calibratedBttsProb: number;
  /** Probabilità finale calibrata NOGOL (0-100) */
  calibratedNoBttsProb: number;
  /** Probabilità grezza Poisson dalle sole quote (0-100) */
  rawPoissonBttsProb: number;
  /** Scostamento in punti percentuali rispetto alla soglia GOL della nazione */
  deltaFromThreshold: number;
  fairGolOdds: number;
  fairNoGolOdds: number;
  margin1X2: number | null;
  marginOU25: number | null;
  estimatedOver25Odds: number;
  impliedProbs: {
    home: number;
    draw: number;
    away: number;
    over25: number;
    under25: number;
  };
  expectedGoals: {
    homeLambda: number;
    awayLambda: number;
    totalLambda: number;
    homeToScoreProb: number;
    awayToScoreProb: number;
    zeroZeroProb: number;
    underdogLambda: number;
  };
  gates: ThresholdGateResult[];
  gatesPassedCount: number;
  topScores: ScorelineProbability[];
  scoreMatrix: number[][];
  marketValue: MarketValueCheck | null;
  summaryReason: string;
}

export interface SavedAnalysis {
  id: string;
  createdAt: string;
  matchName: string;
  leagueId: string;
  country: string;
  leagueName: string;
  inputOdds: {
    home: number | null;
    draw: number | null;
    away: number | null;
    over25: number | null;
    under25: number | null;
  };
  verdict: VerdictType;
  confidence: ConfidenceLevel;
  calibratedBttsProb: number;
  fairGolOdds: number;
  fairNoGolOdds: number;
}
