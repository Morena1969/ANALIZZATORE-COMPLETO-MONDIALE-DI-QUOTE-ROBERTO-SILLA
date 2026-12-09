import { useMemo, useState } from 'react';
import { Download, RotateCcw, Search, Trash2 } from 'lucide-react';
import { SavedAnalysis, VerdictType } from '../types/football';

interface HistoryViewProps {
  history: SavedAnalysis[];
  onReloadAnalysis: (entry: SavedAnalysis) => void;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
  onGoToAnalyzer: () => void;
}

export function HistoryView({
  history,
  onReloadAnalysis,
  onDeleteEntry,
  onClearHistory,
  onGoToAnalyzer,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [filterVerdict, setFilterVerdict] = useState<'ALL' | VerdictType>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((item) => {
      if (filterVerdict !== 'ALL' && item.verdict !== filterVerdict) {
        return false;
      }
      if (!q) return true;
      return (
        item.matchName.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.leagueName.toLowerCase().includes(q)
      );
    });
  }, [history, search, filterVerdict]);

  const handleExportCsv = () => {
    const headers = [
      'Data',
      'Nazione',
      'Campionato',
      'Partita',
      'Quota 1',
      'Quota X',
      'Quota 2',
      'Over 2.5',
      'Under 2.5',
      'Verdetto',
      'Affidabilita',
      'Probabilita GOL %',
      'Quota Equa GOL',
      'Quota Equa NOGOL',
    ];
    const fmt = (v: number | null) => (v !== null ? v.toFixed(2) : '');
    const rows = filtered.map((r) => [
      new Date(r.createdAt).toLocaleString('it-IT'),
      r.country,
      r.leagueName,
      r.matchName,
      fmt(r.inputOdds.home),
      fmt(r.inputOdds.draw),
      fmt(r.inputOdds.away),
      fmt(r.inputOdds.over25),
      fmt(r.inputOdds.under25),
      r.verdict,
      r.confidence,
      r.calibratedBttsProb.toFixed(1),
      r.fairGolOdds.toFixed(2),
      r.fairNoGolOdds.toFixed(2),
    ]);

    const csvContent =
      [headers, ...rows]
        .map((line) =>
          line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')
        )
        .join('\n') + '\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `storico-pronostici-btts.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (history.length === 0) {
    return (
      <div className="bg-white border border-slate-300 rounded-xl p-8 text-center max-w-2xl mx-auto">
        <h1 className="font-display text-xl font-extrabold text-slate-950">
          Nessuna analisi salvata nello storico
        </h1>
        <p className="text-sm font-medium text-slate-800 mt-2">
          Dopo aver calcolato il pronostico GOL o NOGOL di una partita, premi
          “Salva” per archiviare qui quote, probabilità e soglie applicate.
        </p>
        <button
          type="button"
          onClick={onGoToAnalyzer}
          className="mt-4 px-4 py-2 text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
        >
          Vai all’Analizzatore
        </button>
      </div>
    );
  }

  const fmtCell = (v: number | null) => (v !== null ? v.toFixed(2) : '—');

  return (
    <div className="space-y-3">
      <div className="bg-white border border-slate-300 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-300">
          <div>
            <h1 className="font-display text-lg font-extrabold text-slate-950">
              Storico Analisi Salvate ({history.length})
            </h1>
            <p className="text-sm font-medium text-slate-800">
              Archivio locale delle valutazioni effettuate con quote e quote
              eque statistiche.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-950 border border-slate-400 bg-white hover:bg-slate-100 rounded-lg"
            >
              <Download className="w-4 h-4" />
              Esporta CSV
            </button>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-900 border border-rose-300 bg-rose-50 hover:bg-rose-100 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
              Svuota Storico
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-800 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca partita o nazione..."
              className="w-full pl-9 pr-3 py-2 text-sm font-medium text-slate-950 placeholder:text-slate-600 bg-white border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200 rounded-lg">
            {(['ALL', 'GOL', 'NOGOL'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setFilterVerdict(v)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${
                  filterVerdict === v
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-900 hover:text-slate-950'
                }`}
              >
                {v === 'ALL' ? 'Tutte' : v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-950 text-xs">
                <th className="py-2.5 px-4 font-extrabold">Partita & Lega</th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  Quote 1 / X / 2
                </th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  O2.5 / U2.5
                </th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  P(GOL) %
                </th>
                <th className="py-2.5 px-3 font-extrabold">Verdetto</th>
                <th className="py-2.5 px-3 font-extrabold text-right">
                  Equa G / NG
                </th>
                <th className="py-2.5 px-4 font-extrabold text-right">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="py-2 px-4">
                    <div className="font-bold text-slate-950">
                      {entry.matchName}
                    </div>
                    <div className="text-xs font-medium text-slate-800">
                      {entry.country} · {entry.leagueName} ·{' '}
                      {new Date(entry.createdAt).toLocaleDateString('it-IT')}
                    </div>
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950 whitespace-nowrap">
                    {fmtCell(entry.inputOdds.home)} /{' '}
                    {fmtCell(entry.inputOdds.draw)} /{' '}
                    {fmtCell(entry.inputOdds.away)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950 whitespace-nowrap">
                    {fmtCell(entry.inputOdds.over25)} /{' '}
                    {fmtCell(entry.inputOdds.under25)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-extrabold text-slate-950">
                    {entry.calibratedBttsProb.toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span
                      className={`font-extrabold ${
                        entry.verdict === 'GOL'
                          ? 'text-emerald-800'
                          : 'text-rose-800'
                      }`}
                    >
                      {entry.verdict}
                    </span>
                    <span className="text-slate-500 mx-1">·</span>
                    <span className="font-semibold text-slate-900">
                      {entry.confidence}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950 whitespace-nowrap">
                    {entry.fairGolOdds.toFixed(2)} /{' '}
                    {entry.fairNoGolOdds.toFixed(2)}
                  </td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onReloadAnalysis(entry)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Ricarica
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Elimina voce"
                        className="p-1 text-slate-700 hover:text-rose-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
