import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  LeagueProfile,
  LeagueThresholds,
  MacroRegion,
  TacticalProfile,
} from '../types/football';

interface LeaguesAtlasViewProps {
  leagues: LeagueProfile[];
  customThresholdsMap: Record<string, LeagueThresholds>;
  onUpdateThresholds: (leagueId: string, thresholds: LeagueThresholds) => void;
  onResetThresholds: (leagueId: string) => void;
  onSelectForAnalysis: (leagueId: string) => void;
  initialEditLeagueId?: string | null;
}

type SortKey =
  | 'country'
  | 'historicalBtts'
  | 'avgGoals'
  | 'bttsGolThreshold'
  | 'maxOver25ForGol';

const REGIONS: Array<'Tutte' | MacroRegion> = [
  'Tutte',
  'Europa Top',
  'Europa',
  'Americhe',
  'Africa',
  'Asia & Oceania',
];

const PROFILES: Array<'Tutti' | TacticalProfile> = [
  'Tutti',
  'Offensiva Aperta',
  'Equilibrata',
  'Tattica / Chiusa',
  'Fattore Casa Forte',
];

export function LeaguesAtlasView({
  leagues,
  customThresholdsMap,
  onUpdateThresholds,
  onResetThresholds,
  onSelectForAnalysis,
  initialEditLeagueId = null,
}: LeaguesAtlasViewProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Tutte' | MacroRegion>('Tutte');
  const [profileFilter, setProfileFilter] = useState<'Tutti' | TacticalProfile>('Tutti');
  const [tierFilter, setTierFilter] = useState<number | 'Tutti'>('Tutti');
  const [sortKey, setSortKey] = useState<SortKey>('country');
  const [sortAsc, setSortAsc] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(initialEditLeagueId);
  const [draft, setDraft] = useState<LeagueThresholds | null>(() => {
    if (!initialEditLeagueId) return null;
    const found = leagues.find((l) => l.id === initialEditLeagueId);
    return found ? { ...found.thresholds } : null;
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'country');
    }
  };

  const filteredLeagues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leagues
      .filter((item) => {
        if (regionFilter !== 'Tutte' && item.region !== regionFilter) {
          return false;
        }
        if (profileFilter !== 'Tutti' && item.profile !== profileFilter) {
          return false;
        }
        if (tierFilter !== 'Tutti' && item.tier !== tierFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.country.toLowerCase().includes(q) ||
          item.league.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'country') {
          cmp = a.country.localeCompare(b.country, 'it');
          if (cmp === 0) cmp = a.tier - b.tier;
        } else if (sortKey === 'historicalBtts') {
          cmp = a.historicalBtts - b.historicalBtts;
        } else if (sortKey === 'avgGoals') {
          cmp = a.avgGoals - b.avgGoals;
        } else if (sortKey === 'bttsGolThreshold') {
          cmp = a.thresholds.bttsGolThreshold - b.thresholds.bttsGolThreshold;
        } else if (sortKey === 'maxOver25ForGol') {
          cmp = a.thresholds.maxOver25ForGol - b.thresholds.maxOver25ForGol;
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [leagues, search, regionFilter, profileFilter, tierFilter, sortKey, sortAsc]);

  const startEdit = (league: LeagueProfile) => {
    setEditingId(league.id);
    setDraft({ ...league.thresholds });
  };

  const saveEdit = (leagueId: string) => {
    if (!draft) return;
    onUpdateThresholds(leagueId, draft);
    setEditingId(null);
    setDraft(null);
  };

  const editingLeague = editingId
    ? leagues.find((l) => l.id === editingId) ?? null
    : null;

  return (
    <div className="space-y-3">
      <div className="bg-white border border-slate-300 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-300">
          <div>
            <h1 className="font-display text-lg font-extrabold text-slate-950">
              Atlante 57 Nazioni · {leagues.length} Campionati e Soglie
            </h1>
            <p className="text-sm font-medium text-slate-800">
              Tutte le divisioni nazionali (es. Serie A/B/C/D, Premier/Championship/L1/L2) con soglie calibrate per singolo torneo.
            </p>
          </div>
          <div className="text-sm font-bold text-slate-950 font-mono tabular-nums">
            {filteredLeagues.length} / {leagues.length} campionati
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-800 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca nazione o campionato (es. Serie C, League Two)..."
              className="w-full pl-8 pr-7 py-2 text-sm font-medium text-slate-950 placeholder:text-slate-600 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Pulisci filtro"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-800 hover:text-slate-950"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-8 flex flex-wrap items-center gap-1.5">
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-2.5 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap shrink-0 ${
                  regionFilter === region
                    ? 'bg-slate-950 text-white'
                    : 'bg-slate-200 text-slate-950 hover:bg-slate-300'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-900 mr-1">Profilo:</span>
            {PROFILES.map((prof) => (
              <button
                key={prof}
                type="button"
                onClick={() => setProfileFilter(prof)}
                className={`px-2.5 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap shrink-0 ${
                  profileFilter === prof
                    ? 'bg-teal-700 text-white'
                    : 'bg-white border border-slate-300 text-slate-950 hover:bg-slate-100'
                }`}
              >
                {prof}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-900 mr-1">Livello:</span>
            {(['Tutti', 1, 2, 3, 4, 5] as const).map((tier) => (
              <button
                key={String(tier)}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap shrink-0 ${
                  tierFilter === tier
                    ? 'bg-slate-950 text-white'
                    : 'bg-white border border-slate-300 text-slate-950 hover:bg-slate-100'
                }`}
              >
                {tier === 'Tutti' ? 'Tutti' : `${tier}ª Div.`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* THRESHOLD CUSTOMIZATION PANEL WHEN EDITING */}
      {editingLeague && draft && (
        <section className="bg-white border-2 border-teal-700 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-300">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-950">
                Calibrazione Soglie · {editingLeague.country} (
                {editingLeague.league})
              </h2>
              <p className="text-xs font-medium text-slate-800 mt-0.5">
                Le modifiche vengono salvate localmente nel browser e applicate
                immediatamente all’Analizzatore.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {customThresholdsMap[editingLeague.id] && (
                <button
                  type="button"
                  onClick={() => {
                    onResetThresholds(editingLeague.id);
                    setEditingId(null);
                    setDraft(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-950 border border-slate-400 rounded-lg hover:bg-slate-100"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ripristina Predefinite
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDraft(null);
                }}
                className="px-3 py-1.5 text-xs font-bold text-slate-900 hover:text-slate-950"
              >
                Annulla
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-950 mb-1">
                Soglia P(GOL) (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="35"
                max="70"
                value={draft.bttsGolThreshold}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bttsGolThreshold: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-slate-950 font-mono tabular-nums border border-slate-400 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-950 mb-1">
                Max Over 2.5 per GOL
              </label>
              <input
                type="number"
                step="0.01"
                min="1.30"
                max="2.50"
                value={draft.maxOver25ForGol}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    maxOver25ForGol: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-slate-950 font-mono tabular-nums border border-slate-400 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-950 mb-1">
                Min Over 2.5 NOGOL
              </label>
              <input
                type="number"
                step="0.01"
                min="1.50"
                max="3.00"
                value={draft.minOver25ForNoGol}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minOver25ForNoGol: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-slate-950 font-mono tabular-nums border border-slate-400 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-950 mb-1">
                Max Implicita Fav. (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="40"
                max="80"
                value={draft.maxFavImpliedForGol}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    maxFavImpliedForGol: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-slate-950 font-mono tabular-nums border border-slate-400 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-950 mb-1">
                Min λ Sfavorita
              </label>
              <input
                type="number"
                step="0.01"
                min="0.40"
                max="1.50"
                value={draft.minUnderdogLambda}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    minUnderdogLambda: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-slate-950 font-mono tabular-nums border border-slate-400 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => saveEdit(editingLeague.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
            >
              <Check className="w-4 h-4" />
              Salva Soglie Personalizzate
            </button>
          </div>
        </section>
      )}

      {/* DATA TABLE */}
      <div className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-950 text-xs">
                <th className="py-2.5 px-4 font-extrabold">
                  <button
                    type="button"
                    onClick={() => handleSort('country')}
                    className="inline-flex items-center gap-1 hover:text-teal-800"
                  >
                    Nazione & Campionato
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-extrabold">Profilo</th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('avgGoals')}
                    className="inline-flex items-center gap-1 hover:text-teal-800"
                  >
                    Media Gol
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('historicalBtts')}
                    className="inline-flex items-center gap-1 hover:text-teal-800"
                  >
                    BTTS Storico
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('bttsGolThreshold')}
                    className="inline-flex items-center gap-1 hover:text-teal-800"
                  >
                    Soglia P(GOL)
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('maxOver25ForGol')}
                    className="inline-flex items-center gap-1 hover:text-teal-800"
                  >
                    Max O2.5 GOL
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  Max Fav. 1X2
                </th>
                <th className="py-2.5 px-4 font-extrabold text-right">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredLeagues.map((item) => {
                const isCustom = Boolean(customThresholdsMap[item.id]);
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-2 px-4">
                      <div className="font-bold text-slate-950">
                        {item.country} ·{' '}
                        <span className="text-teal-900">{item.league}</span>
                        {isCustom && (
                          <span className="ml-2 text-xs text-teal-800 font-bold">
                            · personalizzata
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-medium text-slate-800">
                        {item.tierLabel} · {item.region}
                      </div>
                    </td>
                    <td className="py-2 px-3 text-xs font-bold text-slate-900 whitespace-nowrap">
                      {item.profile}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                      {item.avgGoals.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                      {item.historicalBtts.toFixed(1)}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-extrabold text-slate-950">
                      ≥ {item.thresholds.bttsGolThreshold.toFixed(1)}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                      ≤ {item.thresholds.maxOver25ForGol.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                      ≤ {item.thresholds.maxFavImpliedForGol.toFixed(1)}%
                    </td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-950 border border-slate-300 rounded hover:bg-slate-100"
                          title="Personalizza soglie"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          Soglie
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectForAnalysis(item.id)}
                          className="px-2.5 py-1 text-xs font-bold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded transition-colors"
                        >
                          Analizza
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
