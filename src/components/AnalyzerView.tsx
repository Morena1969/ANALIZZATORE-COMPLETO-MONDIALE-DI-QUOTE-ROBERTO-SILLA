import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  AnalysisResult,
  LeagueProfile,
  MatchOddsInput,
} from '../types/football';
import { CountrySelector } from './CountrySelector';

interface AnalyzerViewProps {
  leagues: LeagueProfile[];
  selectedLeague: LeagueProfile;
  onSelectLeague: (leagueId: string) => void;
  oddsInput: MatchOddsInput;
  onChangeOdds: (next: MatchOddsInput) => void;
  onAnalyze: () => void;
  onLoadSample: () => void;
  onLoadScenario: (type: 'balanced' | 'homeDominance' | 'tightLow') => void;
  onResetOdds: () => void;
  validationError: string | null;
  result: AnalysisResult | null;
  onSaveAnalysis: () => void;
  justSaved: boolean;
  onOpenAtlasForLeague: () => void;
}

export function AnalyzerView({
  leagues,
  selectedLeague,
  onSelectLeague,
  oddsInput,
  onChangeOdds,
  onAnalyze,
  onLoadSample,
  onLoadScenario,
  onResetOdds,
  validationError,
  result,
  onSaveAnalysis,
  justSaved,
  onOpenAtlasForLeague,
}: AnalyzerViewProps) {
  const updateField = (field: keyof MatchOddsInput, value: string) => {
    onChangeOdds({ ...oddsInput, [field]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* LEFT WORKSPACE COLUMN: ALL ODDS OPTIONAL, ZERO PLACEHOLDERS */}
      <div className="lg:col-span-5 space-y-3">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-300 rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-300">
            <div>
              <h1 className="font-display text-base font-extrabold text-slate-950">
                Quote Pre-Match
              </h1>
              <p className="text-xs font-bold text-slate-800">
                Tutte le quote sono opzionali: inserisci solo quelle che hai.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onLoadSample}
                className="px-2.5 py-1 text-xs font-bold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded transition-colors whitespace-nowrap shrink-0"
              >
                Esempio {selectedLeague.country}
              </button>
              <button
                type="button"
                onClick={onResetOdds}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-950 border border-slate-300 rounded hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Pulisci
              </button>
            </div>
          </div>

          <CountrySelector
            leagues={leagues}
            selectedLeague={selectedLeague}
            onSelect={onSelectLeague}
          />

          {/* ROW 1: 1X2 & OVER/UNDER 2.5 (ALL OPTIONAL, COMPLETELY EMPTY) */}
          <div className="grid grid-cols-5 gap-2">
            <div>
              <label
                htmlFor="odd-1"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                1 (Casa)
              </label>
              <input
                id="odd-1"
                type="text"
                inputMode="decimal"
                value={oddsInput.homeOdds}
                onChange={(e) => updateField('homeOdds', e.target.value)}
                className="w-full px-2 py-2 text-base font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-x"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                X (Pari)
              </label>
              <input
                id="odd-x"
                type="text"
                inputMode="decimal"
                value={oddsInput.drawOdds}
                onChange={(e) => updateField('drawOdds', e.target.value)}
                className="w-full px-2 py-2 text-base font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-2"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                2 (Osp.)
              </label>
              <input
                id="odd-2"
                type="text"
                inputMode="decimal"
                value={oddsInput.awayOdds}
                onChange={(e) => updateField('awayOdds', e.target.value)}
                className="w-full px-2 py-2 text-base font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-o25"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                Over 2.5
              </label>
              <input
                id="odd-o25"
                type="text"
                inputMode="decimal"
                value={oddsInput.over25Odds}
                onChange={(e) => updateField('over25Odds', e.target.value)}
                className="w-full px-2 py-2 text-base font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-u25"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                Under 2.5
              </label>
              <input
                id="odd-u25"
                type="text"
                inputMode="decimal"
                value={oddsInput.under25Odds}
                onChange={(e) => updateField('under25Odds', e.target.value)}
                className="w-full px-2 py-2 text-base font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
          </div>

          {/* ROW 2: OVER/UNDER 1.5 & BOOKMAKER BTTS (ALSO ALWAYS VISIBLE & OPTIONAL) */}
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label
                htmlFor="odd-o15"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                Over 1.5
              </label>
              <input
                id="odd-o15"
                type="text"
                inputMode="decimal"
                value={oddsInput.over15Odds}
                onChange={(e) => updateField('over15Odds', e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-u15"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                Under 1.5
              </label>
              <input
                id="odd-u15"
                type="text"
                inputMode="decimal"
                value={oddsInput.under15Odds}
                onChange={(e) => updateField('under15Odds', e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-btts-yes"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                Book GOL
              </label>
              <input
                id="odd-btts-yes"
                type="text"
                inputMode="decimal"
                value={oddsInput.bttsYesOdds}
                onChange={(e) => updateField('bttsYesOdds', e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="odd-btts-no"
                className="block text-xs font-bold text-slate-950 mb-1"
              >
                Book NOGOL
              </label>
              <input
                id="odd-btts-no"
                type="text"
                inputMode="decimal"
                value={oddsInput.bttsNoOdds}
                onChange={(e) => updateField('bttsNoOdds', e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-bold font-mono tabular-nums text-slate-950 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              />
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2 p-2.5 bg-rose-50 border border-rose-300 rounded-lg text-sm font-semibold text-rose-900"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
              <span>{validationError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-display font-bold text-base rounded-lg transition-colors min-h-[42px]"
          >
            Calcola Pronostico GOL / NOGOL
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-bold text-slate-900">Scenari test:</span>
            <button
              type="button"
              onClick={() => onLoadScenario('balanced')}
              className="px-2.5 py-1 font-bold text-slate-950 bg-slate-200 hover:bg-slate-300 rounded transition-colors whitespace-nowrap shrink-0"
            >
              Aperta (1.75)
            </button>
            <button
              type="button"
              onClick={() => onLoadScenario('homeDominance')}
              className="px-2.5 py-1 font-bold text-slate-950 bg-slate-200 hover:bg-slate-300 rounded transition-colors whitespace-nowrap shrink-0"
            >
              Dominio (1.30)
            </button>
            <button
              type="button"
              onClick={() => onLoadScenario('tightLow')}
              className="px-2.5 py-1 font-bold text-slate-950 bg-slate-200 hover:bg-slate-300 rounded transition-colors whitespace-nowrap shrink-0"
            >
              Chiusa (2.25)
            </button>
          </div>
        </form>

        {/* COMPACT NATIONAL THRESHOLDS GRID */}
        <section className="bg-white border border-slate-300 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-300">
            <h2 className="font-display text-sm font-extrabold text-slate-950">
              Soglie {selectedLeague.country} · {selectedLeague.league}
            </h2>
            <button
              type="button"
              onClick={onOpenAtlasForLeague}
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Modifica
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg">
              <div className="text-xs font-bold text-slate-800">Soglia P(GOL)</div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950">
                ≥ {selectedLeague.thresholds.bttsGolThreshold.toFixed(1)}%
              </div>
            </div>
            <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg">
              <div className="text-xs font-bold text-slate-800">Max O2.5 GOL</div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950">
                ≤ {selectedLeague.thresholds.maxOver25ForGol.toFixed(2)}
              </div>
            </div>
            <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg">
              <div className="text-xs font-bold text-slate-800">Allerta NOGOL</div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950">
                ≥ {selectedLeague.thresholds.minOver25ForNoGol.toFixed(2)}
              </div>
            </div>
            <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg">
              <div className="text-xs font-bold text-slate-800">Max Fav. 1X2</div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950">
                ≤ {selectedLeague.thresholds.maxFavImpliedForGol.toFixed(1)}%
              </div>
            </div>
            <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg">
              <div className="text-xs font-bold text-slate-800">Min λ Sfavorita</div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950">
                ≥ {selectedLeague.thresholds.minUnderdogLambda.toFixed(2)}
              </div>
            </div>
            <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg">
              <div className="text-xs font-bold text-slate-800">Storico BTTS</div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-slate-950">
                {selectedLeague.historicalBtts.toFixed(1)}%
              </div>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-900 leading-snug">
            {selectedLeague.homeBiasNote}
          </p>
        </section>
      </div>

      {/* RIGHT WORKSPACE COLUMN */}
      <div className="lg:col-span-7 space-y-3">
        {!result ? (
          <div className="bg-white border border-slate-300 rounded-xl p-6 text-center">
            <h2 className="font-display text-base font-extrabold text-slate-950">
              Pronto per l’analisi statistica
            </h2>
            <p className="text-sm font-medium text-slate-900 max-w-md mx-auto mt-1.5">
              Inserisci le quote che hai a disposizione (anche una o due quote
              soltanto) oppure premi Calcola per valutare la base statistica di{' '}
              {selectedLeague.country} ({selectedLeague.league}).
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onAnalyze}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
              >
                Calcola con Base {selectedLeague.league}
              </button>
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-950 bg-slate-200 hover:bg-slate-300 rounded-lg transition-colors"
              >
                Carica Esempio {selectedLeague.country}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* PRIMARY VERDICT FOCAL ANCHOR */}
            <section className="bg-white border border-slate-300 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-300">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-display text-xl font-extrabold tracking-tight ${
                      result.verdict === 'GOL'
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-300'
                        : 'bg-rose-50 text-rose-900 border border-rose-300'
                    }`}
                  >
                    {result.verdict === 'GOL' ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-rose-700 shrink-0" />
                    )}
                    <span>
                      {result.verdict === 'GOL'
                        ? 'GOL (BTTS Sì)'
                        : 'NOGOL (BTTS No)'}
                    </span>
                  </div>

                  <div className="text-sm font-medium text-slate-900">
                    <span className="font-extrabold text-slate-950">
                      {result.league.country} · {result.league.league}
                    </span>
                    <span className="text-slate-500 mx-1.5">·</span>
                    <span>
                      Affidabilità{' '}
                      <strong
                        className={
                          result.confidence === 'Bordo Soglia'
                            ? 'text-amber-800'
                            : 'text-slate-950'
                        }
                      >
                        {result.confidence}
                      </strong>
                    </span>
                    <span className="text-slate-500 mx-1.5">·</span>
                    <span className="font-mono tabular-nums font-bold text-slate-950">
                      {result.deltaFromThreshold >= 0 ? '+' : ''}
                      {result.deltaFromThreshold.toFixed(1)} pp
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSaveAnalysis}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border border-slate-400 text-slate-950 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <BookmarkPlus className="w-4 h-4 text-teal-800" />
                  {justSaved ? 'Salvata' : 'Salva'}
                </button>
              </div>

              <div className="text-xs font-bold text-slate-900">
                {result.usedInputsLabel}
              </div>

              {/* PROBABILITY BAR WITH LEAGUE THRESHOLD MARKER */}
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="font-mono tabular-nums font-extrabold text-emerald-800 text-lg">
                    GOL {result.calibratedBttsProb.toFixed(1)}%
                  </span>
                  <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                    Soglia {result.league.league}:{' '}
                    {result.league.thresholds.bttsGolThreshold.toFixed(1)}%
                  </span>
                  <span className="font-mono tabular-nums font-extrabold text-rose-800 text-lg">
                    NOGOL {result.calibratedNoBttsProb.toFixed(1)}%
                  </span>
                </div>

                <div className="relative h-3 w-full bg-rose-100 rounded-full overflow-visible border border-slate-300">
                  <div
                    className="h-full bg-emerald-600 rounded-l-full transition-[width] duration-200"
                    style={{ width: `${result.calibratedBttsProb}%` }}
                  />
                  <div
                    className="absolute -top-1 -bottom-1 w-0.5 bg-slate-950"
                    style={{
                      left: `${result.league.thresholds.bttsGolThreshold}%`,
                    }}
                    title={`Soglia GOL ${result.league.country}: ${result.league.thresholds.bttsGolThreshold.toFixed(1)}%`}
                  />
                </div>
              </div>

              <p className="text-sm font-medium text-slate-950 leading-relaxed">
                {result.summaryReason}
              </p>

              {/* COMPACT KPI STRIP */}
              <div className="pt-2.5 border-t border-slate-300 grid grid-cols-3 sm:grid-cols-6 gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-800">Equa GOL</div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-slate-950">
                    {result.fairGolOdds.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Equa NOGOL</div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-slate-950">
                    {result.fairNoGolOdds.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">λ Casa / Osp</div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-slate-950">
                    {result.expectedGoals.homeLambda.toFixed(2)} /{' '}
                    {result.expectedGoals.awayLambda.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Segna C / O</div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-slate-950">
                    {result.expectedGoals.homeToScoreProb.toFixed(0)}% /{' '}
                    {result.expectedGoals.awayToScoreProb.toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Rischio 0-0</div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-slate-950">
                    {result.expectedGoals.zeroZeroProb.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Aggio 1X2/OU</div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-slate-950">
                    {result.margin1X2 !== null
                      ? `${result.margin1X2.toFixed(1)}%`
                      : '—'}{' '}
                    /{' '}
                    {result.marginOU25 !== null
                      ? `${result.marginOU25.toFixed(1)}%`
                      : '—'}
                  </div>
                </div>
              </div>

              {result.marketValue && (
                <div className="pt-2.5 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-slate-950">
                    Value Check Bookmaker:{' '}
                    <span className="text-teal-900">
                      {result.marketValue.recommendedValueSide}
                    </span>
                  </span>
                  <div className="flex items-center gap-4 font-mono tabular-nums font-bold text-slate-950">
                    {oddsInput.bttsYesOdds.trim() && (
                      <span>
                        EV GOL:{' '}
                        <strong
                          className={
                            result.marketValue.evGolPercent >= 3
                              ? 'text-emerald-800'
                              : 'text-slate-950'
                          }
                        >
                          {result.marketValue.evGolPercent >= 0 ? '+' : ''}
                          {result.marketValue.evGolPercent.toFixed(1)}%
                        </strong>
                      </span>
                    )}
                    {oddsInput.bttsNoOdds.trim() && (
                      <span>
                        EV NOGOL:{' '}
                        <strong
                          className={
                            result.marketValue.evNoGolPercent >= 3
                              ? 'text-emerald-800'
                              : 'text-slate-950'
                          }
                        >
                          {result.marketValue.evNoGolPercent >= 0 ? '+' : ''}
                          {result.marketValue.evNoGolPercent.toFixed(1)}%
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* COMPACT 4 COUNTRY THRESHOLD GATES TABLE */}
            <section className="bg-white border border-slate-300 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-300">
                <h2 className="font-display text-sm font-extrabold text-slate-950">
                  Verifica 4 Criteri Soglia · {result.league.country} (
                  {result.league.league})
                </h2>
                <span className="font-mono tabular-nums text-xs font-bold text-slate-950">
                  {result.gatesPassedCount}/4 pro-GOL
                </span>
              </div>

              <div className="overflow-x-auto mt-1">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-900 text-xs">
                      <th className="py-1.5 pr-2 font-bold">Criterio</th>
                      <th className="py-1.5 px-2 font-bold text-right">
                        Partita
                      </th>
                      <th className="py-1.5 px-2 font-bold text-right">
                        Soglia
                      </th>
                      <th className="py-1.5 pl-2 font-bold text-right">
                        Segnale
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {result.gates.map((gate) => (
                      <tr key={gate.id}>
                        <td className="py-1.5 pr-2">
                          <span className="font-bold text-slate-950">
                            {gate.title}
                          </span>
                          <span className="hidden sm:inline text-slate-800 ml-1.5 text-xs font-medium">
                            — {gate.impactNote}
                          </span>
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono tabular-nums font-extrabold text-slate-950 whitespace-nowrap">
                          {gate.actualLabel}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                          {gate.thresholdLabel}
                        </td>
                        <td className="py-1.5 pl-2 text-right whitespace-nowrap">
                          <span
                            className={`font-extrabold ${
                              gate.passedForGol
                                ? 'text-emerald-800'
                                : 'text-rose-800'
                            }`}
                          >
                            {gate.passedForGol ? 'Pro GOL' : 'Pro NOGOL'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* COMPACT TOP SCORES + 0-4 MATRIX */}
            <section className="bg-white border border-slate-300 rounded-xl p-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <h2 className="font-display text-sm font-extrabold text-slate-950 mb-2">
                    Top 6 Risultati Esatti
                  </h2>
                  <div className="divide-y divide-slate-200 border border-slate-300 rounded-lg overflow-hidden">
                    {result.topScores.map((s) => (
                      <div
                        key={`${s.homeGoals}-${s.awayGoals}`}
                        className="px-3 py-1.5 flex items-center justify-between text-sm bg-white"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono tabular-nums font-extrabold text-slate-950 w-9">
                            {s.homeGoals}-{s.awayGoals}
                          </span>
                          <span
                            className={`text-xs font-extrabold ${
                              s.isBtts ? 'text-emerald-800' : 'text-rose-800'
                            }`}
                          >
                            {s.isBtts ? 'GOL' : 'NOGOL'}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums font-extrabold text-slate-950">
                          {s.probability.toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-7">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-display text-sm font-extrabold text-slate-950">
                      Matrice 0–4 Gol (Casa / Ospite)
                    </h2>
                    <span className="font-mono tabular-nums text-xs font-bold text-slate-950">
                      λ Tot {result.expectedGoals.totalLambda.toFixed(2)}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-center font-mono tabular-nums text-xs">
                      <thead>
                        <tr className="text-slate-950">
                          <th className="p-1.5 text-left font-bold">C\T</th>
                          {[0, 1, 2, 3, 4].map((a) => (
                            <th key={a} className="p-1.5 font-extrabold">
                              {a}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[0, 1, 2, 3, 4].map((h) => (
                          <tr key={h} className="border-t border-slate-200">
                            <th className="p-1.5 text-left font-extrabold text-slate-950">
                              {h}
                            </th>
                            {[0, 1, 2, 3, 4].map((a) => {
                              const probPct =
                                (result.scoreMatrix[h]?.[a] ?? 0) * 100;
                              const isGol = h >= 1 && a >= 1;
                              return (
                                <td
                                  key={a}
                                  className={`p-1.5 rounded-sm font-bold ${
                                    isGol
                                      ? probPct >= 7
                                        ? 'bg-emerald-100 text-emerald-950 font-extrabold'
                                        : 'bg-emerald-50/70 text-slate-950'
                                      : probPct >= 7
                                        ? 'bg-rose-100 text-rose-950 font-extrabold'
                                        : 'bg-slate-100 text-slate-950'
                                  }`}
                                >
                                  {probPct.toFixed(1)}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
