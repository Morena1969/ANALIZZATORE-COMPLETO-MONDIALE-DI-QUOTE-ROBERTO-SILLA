import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { AnalyzerView } from './components/AnalyzerView';
import { HistoryView } from './components/HistoryView';
import { LeaguesAtlasView } from './components/LeaguesAtlasView';
import { OddsGuideView } from './components/OddsGuideView';
import { LEAGUES } from './data/leagues';
import {
  AnalysisResult,
  LeagueProfile,
  LeagueThresholds,
  MatchOddsInput,
  SavedAnalysis,
} from './types/football';
import {
  analyzeMatchOdds,
  parseItalianDecimal,
  validateOddsInput,
} from './utils/statisticalEngine';

type ActiveTab = 'analyzer' | 'atlas' | 'history' | 'guide';

const STORAGE_HISTORY_KEY = 'quotastat_history_v1';
const STORAGE_THRESHOLDS_KEY = 'quotastat_custom_thresholds_v1';

const EMPTY_ODDS: MatchOddsInput = {
  matchName: '',
  homeOdds: '',
  drawOdds: '',
  awayOdds: '',
  over25Odds: '',
  under25Odds: '',
  over15Odds: '',
  under15Odds: '',
  bttsYesOdds: '',
  bttsNoOdds: '',
};

function createSampleInput(league: LeagueProfile): MatchOddsInput {
  const s = league.sampleMatch;
  return {
    matchName: s.label,
    homeOdds: s.homeOdds.toFixed(2),
    drawOdds: s.drawOdds.toFixed(2),
    awayOdds: s.awayOdds.toFixed(2),
    over25Odds: s.over25Odds.toFixed(2),
    under25Odds: s.under25Odds.toFixed(2),
    over15Odds: s.over15Odds ? s.over15Odds.toFixed(2) : '',
    under15Odds: s.under15Odds ? s.under15Odds.toFixed(2) : '',
    bttsYesOdds: s.bttsYesOdds ? s.bttsYesOdds.toFixed(2) : '',
    bttsNoOdds: s.bttsNoOdds ? s.bttsNoOdds.toFixed(2) : '',
  };
}

interface ResetSnapshot {
  selectedLeagueId: string;
  oddsInput: MatchOddsInput;
  customThresholdsMap: Record<string, LeagueThresholds>;
  history: SavedAnalysis[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('analyzer');
  const [selectedLeagueId, setSelectedLeagueId] = useState<string>('italia-serie-a');
  const [atlasEditLeagueId, setAtlasEditLeagueId] = useState<string | null>(
    null
  );
  const [resetSnapshot, setResetSnapshot] = useState<ResetSnapshot | null>(
    null
  );

  const [customThresholdsMap, setCustomThresholdsMap] = useState<
    Record<string, LeagueThresholds>
  >(() => {
    try {
      const raw = localStorage.getItem(STORAGE_THRESHOLDS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [history, setHistory] = useState<SavedAnalysis[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const mergedLeagues = useMemo<LeagueProfile[]>(() => {
    return LEAGUES.map((league) => {
      const custom = customThresholdsMap[league.id];
      return custom ? { ...league, thresholds: custom } : league;
    });
  }, [customThresholdsMap]);

  const selectedLeague = useMemo<LeagueProfile>(() => {
    return (
      mergedLeagues.find((l) => l.id === selectedLeagueId) ?? mergedLeagues[0]
    );
  }, [mergedLeagues, selectedLeagueId]);

  const [oddsInput, setOddsInput] = useState<MatchOddsInput>(EMPTY_ODDS);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_THRESHOLDS_KEY,
        JSON.stringify(customThresholdsMap)
      );
    } catch {
      // ignore storage quota issues
    }
  }, [customThresholdsMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore storage quota issues
    }
  }, [history]);

  const recomputeWithLeague = (
    targetLeague: LeagueProfile,
    input: MatchOddsInput
  ) => {
    const err = validateOddsInput(input);
    if (!err && result !== null) {
      setValidationError(null);
      setResult(analyzeMatchOdds(targetLeague, input));
    }
  };

  const handleSelectLeague = (leagueId: string) => {
    setSelectedLeagueId(leagueId);
    setJustSaved(false);
    setResetSnapshot(null);
    const nextLeague = mergedLeagues.find((l) => l.id === leagueId);
    if (nextLeague) {
      recomputeWithLeague(nextLeague, oddsInput);
    }
  };

  const handleAnalyze = () => {
    setJustSaved(false);
    setResetSnapshot(null);
    const err = validateOddsInput(oddsInput);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setResult(analyzeMatchOdds(selectedLeague, oddsInput));
  };

  const handleLoadSample = () => {
    setJustSaved(false);
    setResetSnapshot(null);
    const sample = createSampleInput(selectedLeague);
    setOddsInput(sample);
    setValidationError(null);
    setResult(analyzeMatchOdds(selectedLeague, sample));
  };

  const handleLoadScenario = (
    type: 'balanced' | 'homeDominance' | 'tightLow'
  ) => {
    setJustSaved(false);
    setResetSnapshot(null);
    let next: MatchOddsInput;
    if (type === 'balanced') {
      next = {
        ...oddsInput,
        matchName: `Test Partita Aperta (${selectedLeague.country})`,
        homeOdds: '2.35',
        drawOdds: '3.40',
        awayOdds: '2.95',
        over25Odds: '1.75',
        under25Odds: '2.05',
        over15Odds: '',
        under15Odds: '',
        bttsYesOdds: '',
        bttsNoOdds: '',
      };
    } else if (type === 'homeDominance') {
      next = {
        ...oddsInput,
        matchName: `Test Dominio Casa (${selectedLeague.country})`,
        homeOdds: '1.30',
        drawOdds: '5.25',
        awayOdds: '9.50',
        over25Odds: '1.68',
        under25Odds: '2.15',
        over15Odds: '',
        under15Odds: '',
        bttsYesOdds: '',
        bttsNoOdds: '',
      };
    } else {
      next = {
        ...oddsInput,
        matchName: `Test Partita Chiusa (${selectedLeague.country})`,
        homeOdds: '2.20',
        drawOdds: '3.05',
        awayOdds: '3.50',
        over25Odds: '2.25',
        under25Odds: '1.62',
        over15Odds: '',
        under15Odds: '',
        bttsYesOdds: '',
        bttsNoOdds: '',
      };
    }
    setOddsInput(next);
    setValidationError(null);
    setResult(analyzeMatchOdds(selectedLeague, next));
  };

  const handleResetOdds = () => {
    setJustSaved(false);
    setValidationError(null);
    setOddsInput(EMPTY_ODDS);
    setResult(null);
  };

  const handleResetApp = () => {
    setResetSnapshot({
      selectedLeagueId,
      oddsInput,
      customThresholdsMap,
      history,
    });
    setSelectedLeagueId('italia-serie-a');
    setAtlasEditLeagueId(null);
    setCustomThresholdsMap({});
    setHistory([]);
    setOddsInput(EMPTY_ODDS);
    setValidationError(null);
    setResult(null);
    setJustSaved(false);
    setActiveTab('analyzer');
  };

  const handleUndoResetApp = () => {
    if (!resetSnapshot) return;
    setSelectedLeagueId(resetSnapshot.selectedLeagueId);
    setCustomThresholdsMap(resetSnapshot.customThresholdsMap);
    setHistory(resetSnapshot.history);
    setOddsInput(resetSnapshot.oddsInput);
    const restoredLeague =
      LEAGUES.find((l) => l.id === resetSnapshot.selectedLeagueId) ?? LEAGUES[0];
    const effectiveLeague = resetSnapshot.customThresholdsMap[restoredLeague.id]
      ? {
          ...restoredLeague,
          thresholds: resetSnapshot.customThresholdsMap[restoredLeague.id],
        }
      : restoredLeague;
    const err = validateOddsInput(resetSnapshot.oddsInput);
    setValidationError(err);
    setResult(
      err ? null : analyzeMatchOdds(effectiveLeague, resetSnapshot.oddsInput)
    );
    setResetSnapshot(null);
  };

  const handleSaveAnalysis = () => {
    if (!result) return;
    const toNum = (s: string) => {
      const n = parseItalianDecimal(s);
      return Number.isNaN(n) ? null : n;
    };
    const entry: SavedAnalysis = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      matchName: `${result.league.country} · ${result.league.league}`,
      leagueId: result.league.id,
      country: result.league.country,
      leagueName: result.league.league,
      inputOdds: {
        home: toNum(oddsInput.homeOdds),
        draw: toNum(oddsInput.drawOdds),
        away: toNum(oddsInput.awayOdds),
        over25: toNum(oddsInput.over25Odds),
        under25: toNum(oddsInput.under25Odds),
      },
      verdict: result.verdict,
      confidence: result.confidence,
      calibratedBttsProb: result.calibratedBttsProb,
      fairGolOdds: result.fairGolOdds,
      fairNoGolOdds: result.fairNoGolOdds,
    };
    setHistory((prev) => [entry, ...prev]);
    setJustSaved(true);
  };

  const handleUpdateThresholds = (
    leagueId: string,
    thresholds: LeagueThresholds
  ) => {
    setCustomThresholdsMap((prev) => ({
      ...prev,
      [leagueId]: thresholds,
    }));
    if (leagueId === selectedLeagueId) {
      const updatedLeague = { ...selectedLeague, thresholds };
      recomputeWithLeague(updatedLeague, oddsInput);
    }
  };

  const handleResetThresholds = (leagueId: string) => {
    setCustomThresholdsMap((prev) => {
      const next = { ...prev };
      delete next[leagueId];
      return next;
    });
    if (leagueId === selectedLeagueId) {
      const original = LEAGUES.find((l) => l.id === leagueId);
      if (original) recomputeWithLeague(original, oddsInput);
    }
  };

  const handleSelectLeagueFromAtlas = (leagueId: string) => {
    setSelectedLeagueId(leagueId);
    setActiveTab('analyzer');
    const target = mergedLeagues.find((l) => l.id === leagueId);
    if (target) {
      const sample = createSampleInput(target);
      setOddsInput(sample);
      setValidationError(null);
      setResult(analyzeMatchOdds(target, sample));
      setJustSaved(false);
    }
  };

  const handleReloadHistoryEntry = (entry: SavedAnalysis) => {
    const target =
      mergedLeagues.find((l) => l.id === entry.leagueId) ?? mergedLeagues[0];
    setSelectedLeagueId(target.id);
    const fmt = (v: number | null) => (v !== null ? v.toFixed(2) : '');
    const restoredInput: MatchOddsInput = {
      matchName: entry.matchName,
      homeOdds: fmt(entry.inputOdds.home),
      drawOdds: fmt(entry.inputOdds.draw),
      awayOdds: fmt(entry.inputOdds.away),
      over25Odds: fmt(entry.inputOdds.over25),
      under25Odds: fmt(entry.inputOdds.under25),
      over15Odds: '',
      under15Odds: '',
      bttsYesOdds: '',
      bttsNoOdds: '',
    };
    setOddsInput(restoredInput);
    setValidationError(null);
    setResult(analyzeMatchOdds(target, restoredInput));
    setJustSaved(false);
    setActiveTab('analyzer');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* COMPACT 3-ZONE TOP BAR WITH GLOBAL RESET APP */}
      <header className="bg-white border-b border-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('analyzer')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0 text-left"
          >
            QuotaStat Mondiale
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navigazione principale"
            className="hidden md:flex items-center gap-6 text-sm font-bold"
          >
            <button
              type="button"
              onClick={() => setActiveTab('analyzer')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'analyzer'
                  ? 'border-teal-700 text-slate-950'
                  : 'border-transparent text-slate-800 hover:text-slate-950'
              }`}
            >
              Analizzatore
            </button>
            <button
              type="button"
              onClick={() => {
                setAtlasEditLeagueId(null);
                setActiveTab('atlas');
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'atlas'
                  ? 'border-teal-700 text-slate-950'
                  : 'border-transparent text-slate-800 hover:text-slate-950'
              }`}
            >
              Atlante Campionati
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'history'
                  ? 'border-teal-700 text-slate-950'
                  : 'border-transparent text-slate-800 hover:text-slate-950'
              }`}
            >
              Storico ({history.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'guide'
                  ? 'border-teal-700 text-slate-950'
                  : 'border-transparent text-slate-800 hover:text-slate-950'
              }`}
            >
              Guida Quote
            </button>
          </nav>

          {/* Zone 3: Single primary global action — Reset App */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleResetApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset App
            </button>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <nav
          aria-label="Navigazione mobile"
          className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-4 overflow-x-auto text-sm font-bold"
        >
          <button
            type="button"
            onClick={() => setActiveTab('analyzer')}
            className={`whitespace-nowrap shrink-0 py-0.5 ${
              activeTab === 'analyzer'
                ? 'text-teal-900 underline underline-offset-4'
                : 'text-slate-900'
            }`}
          >
            Analizzatore
          </button>
          <button
            type="button"
            onClick={() => {
              setAtlasEditLeagueId(null);
              setActiveTab('atlas');
            }}
            className={`whitespace-nowrap shrink-0 py-0.5 ${
              activeTab === 'atlas'
                ? 'text-teal-900 underline underline-offset-4'
                : 'text-slate-900'
            }`}
          >
            Atlante Campionati
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`whitespace-nowrap shrink-0 py-0.5 ${
              activeTab === 'history'
                ? 'text-teal-900 underline underline-offset-4'
                : 'text-slate-900'
            }`}
          >
            Storico ({history.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`whitespace-nowrap shrink-0 py-0.5 ${
              activeTab === 'guide'
                ? 'text-teal-900 underline underline-offset-4'
                : 'text-slate-900'
            }`}
          >
            Guida Quote
          </button>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        {resetSnapshot && (
          <div className="mb-3 px-3.5 py-2 bg-white border border-slate-400 rounded-lg flex items-center justify-between gap-3 text-sm font-medium text-slate-950">
            <span>
              App ripristinata: quote, soglie personalizzate e storico riportati
              allo stato iniziale.
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleUndoResetApp}
                className="font-bold text-teal-800 hover:text-teal-950 underline underline-offset-2"
              >
                Annulla Reset
              </button>
              <button
                type="button"
                onClick={() => setResetSnapshot(null)}
                className="font-bold text-slate-800 hover:text-slate-950"
              >
                Chiudi
              </button>
            </div>
          </div>
        )}

        {activeTab === 'analyzer' && (
          <AnalyzerView
            leagues={mergedLeagues}
            selectedLeague={selectedLeague}
            onSelectLeague={handleSelectLeague}
            oddsInput={oddsInput}
            onChangeOdds={(next) => {
              setOddsInput(next);
              setJustSaved(false);
              setResetSnapshot(null);
            }}
            onAnalyze={handleAnalyze}
            onLoadSample={handleLoadSample}
            onLoadScenario={handleLoadScenario}
            onResetOdds={handleResetOdds}
            validationError={validationError}
            result={result}
            onSaveAnalysis={handleSaveAnalysis}
            justSaved={justSaved}
            onOpenAtlasForLeague={() => {
              setAtlasEditLeagueId(selectedLeague.id);
              setActiveTab('atlas');
            }}
          />
        )}

        {activeTab === 'atlas' && (
          <LeaguesAtlasView
            key={atlasEditLeagueId ?? 'atlas-all'}
            leagues={mergedLeagues}
            customThresholdsMap={customThresholdsMap}
            onUpdateThresholds={handleUpdateThresholds}
            onResetThresholds={handleResetThresholds}
            onSelectForAnalysis={handleSelectLeagueFromAtlas}
            initialEditLeagueId={atlasEditLeagueId}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            onReloadAnalysis={handleReloadHistoryEntry}
            onDeleteEntry={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearHistory={() => setHistory([])}
            onGoToAnalyzer={() => setActiveTab('analyzer')}
          />
        )}

        {activeTab === 'guide' && (
          <OddsGuideView onBackToAnalyzer={() => setActiveTab('analyzer')} />
        )}
      </main>

      <footer className="border-t border-slate-300 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-900">
          <span>
            QuotaStat Mondiale · Modello statistico Poisson-Dixon-Coles su 57
            nazioni ({mergedLeagues.length} campionati)
          </span>
          <span>
            Analisi probabilistica pre-match GOL / NOGOL
          </span>
        </div>
      </footer>
    </div>
  );
}
