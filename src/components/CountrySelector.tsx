import { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { LeagueProfile, MacroRegion } from '../types/football';

interface CountrySelectorProps {
  leagues: LeagueProfile[];
  selectedLeague: LeagueProfile;
  onSelect: (leagueId: string) => void;
}

const REGIONS: Array<'Tutte' | MacroRegion> = [
  'Tutte',
  'Europa Top',
  'Europa',
  'Americhe',
  'Africa',
  'Asia & Oceania',
];

export function CountrySelector({
  leagues,
  selectedLeague,
  onSelect,
}: CountrySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Tutte' | MacroRegion>('Tutte');

  const countriesGrouped = useMemo(() => {
    const map = new Map<string, LeagueProfile[]>();
    for (const item of leagues) {
      const existing = map.get(item.country);
      if (existing) existing.push(item);
      else map.set(item.country, [item]);
    }
    return Array.from(map.entries())
      .map(([country, divisions]) => ({
        country,
        countryCode: divisions[0].countryCode,
        region: divisions[0].region,
        divisions: [...divisions].sort((a, b) => a.tier - b.tier),
      }))
      .sort((a, b) => a.country.localeCompare(b.country, 'it'));
  }, [leagues]);

  const currentCountryDivisions = useMemo(() => {
    return leagues
      .filter((l) => l.country === selectedLeague.country)
      .sort((a, b) => a.tier - b.tier);
  }, [leagues, selectedLeague.country]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countriesGrouped.filter((group) => {
      if (regionFilter !== 'Tutte' && group.region !== regionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        group.country.toLowerCase().includes(q) ||
        group.divisions.some((d) => d.league.toLowerCase().includes(q))
      );
    });
  }, [countriesGrouped, query, regionFilter]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-1 mb-1">
          <label
            htmlFor="country-selector-trigger"
            className="text-sm font-bold text-slate-950"
          >
            Nazione ({countriesGrouped.length}) & Campionato
          </label>
          <span className="text-xs font-semibold text-slate-900 font-mono tabular-nums">
            Soglia GOL ≥ {selectedLeague.thresholds.bttsGolThreshold.toFixed(1)}% · BTTS {selectedLeague.historicalBtts.toFixed(0)}%
          </span>
        </div>

        <button
          id="country-selector-trigger"
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-white border border-slate-400 rounded-lg text-left hover:border-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 transition-colors min-h-[42px]"
        >
          <div className="min-w-0 flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-800 w-6 shrink-0">
              {selectedLeague.countryCode}
            </span>
            <span className="font-display text-base font-bold text-slate-950 truncate">
              {selectedLeague.country}
            </span>
            <span className="text-slate-500 shrink-0 font-bold" aria-hidden="true">
              ·
            </span>
            <span className="text-sm font-bold text-teal-900 truncate">
              {selectedLeague.league}
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-900 shrink-0 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-400 rounded-lg shadow-lg overflow-hidden">
            <div className="p-2.5 border-b border-slate-300 space-y-2 bg-slate-50">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-700 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cerca nazione o campionato (es. Italia, Serie B...)"
                  className="w-full pl-8 pr-7 py-2 text-sm font-medium text-slate-950 placeholder:text-slate-600 bg-white border border-slate-400 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                  autoFocus
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Cancella ricerca"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-700 hover:text-slate-950"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setRegionFilter(region)}
                    className={`px-2.5 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap shrink-0 ${
                      regionFilter === region
                        ? 'bg-slate-950 text-white'
                        : 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

            <ul
              role="listbox"
              className="max-h-72 overflow-y-auto divide-y divide-slate-200"
            >
              {filteredCountries.length === 0 ? (
                <li className="px-4 py-5 text-center text-sm font-medium text-slate-800">
                  Nessuna nazione o campionato trovato per "{query}".
                </li>
              ) : (
                filteredCountries.map((group) => {
                  const isCurrentCountry =
                    group.country === selectedLeague.country;
                  const matchingDiv =
                    query.trim() &&
                    group.divisions.find((d) =>
                      d.league.toLowerCase().includes(query.trim().toLowerCase())
                    );
                  const targetDivision = matchingDiv || group.divisions[0];

                  return (
                    <li key={group.country}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(targetDivision.id);
                          setIsOpen(false);
                        }}
                        className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                          isCurrentCountry
                            ? 'bg-teal-50 text-slate-950'
                            : 'hover:bg-slate-100 text-slate-950'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-700 w-6 shrink-0">
                            {group.countryCode}
                          </span>
                          <span className="font-bold text-sm truncate text-slate-950">
                            {group.country}
                          </span>
                          <span className="text-slate-500 font-bold" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs font-medium text-slate-800 truncate">
                            {group.divisions.map((d) => d.league).join(', ')}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold tabular-nums text-slate-900 shrink-0">
                          {group.divisions.length} leghe
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {/* SELEZIONE RAPIDA CAMPIONATO INTERNO ALLA NAZIONE */}
      <div
        role="group"
        aria-label={`Campionati di ${selectedLeague.country}`}
        className="flex flex-wrap items-center gap-1.5"
      >
        {currentCountryDivisions.map((div) => {
          const isActive = div.id === selectedLeague.id;
          return (
            <button
              key={div.id}
              type="button"
              onClick={() => onSelect(div.id)}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-200 text-slate-950 hover:bg-slate-300'
              }`}
            >
              {div.league}
            </button>
          );
        })}
      </div>
    </div>
  );
}
