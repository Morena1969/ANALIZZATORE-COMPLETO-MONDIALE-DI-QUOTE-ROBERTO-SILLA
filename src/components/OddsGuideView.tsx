interface OddsGuideViewProps {
  onBackToAnalyzer: () => void;
}

export function OddsGuideView({ onBackToAnalyzer }: OddsGuideViewProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <section className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
        <div className="pb-3 border-b border-slate-300">
          <h1 className="font-display text-xl font-extrabold text-slate-950">
            Quali quote servono per sapere se una partita è GOL o NOGOL?
          </h1>
          <p className="text-sm font-medium text-slate-900 mt-1.5 leading-relaxed">
            Non serve conoscere a memoria i mercati secondari: dal punto di
            vista matematico-statistico bastano <strong>5 quote base</strong>{' '}
            presenti su qualsiasi bookmaker per ricavare i gol attesi di Casa e
            Trasferta e confrontarli con le soglie del singolo campionato.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-extrabold text-slate-950">
              01. Quote 1X2 (1, X, 2) — Misurano lo squilibrio
            </h2>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              Le quote dell’esito finale indicano quanta differenza tecnica c’è
              tra le due squadre. Se la favorita ha quota 1.25 e la sfavorita
              10.00, quasi tutti i gol attesi appartengono a una sola squadra:
              anche con un Over 2.5 basso il risultato tipico è 2-0 o 3-0
              (NOGOL).
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-base font-extrabold text-slate-950">
              02. Quote Under / Over 2.5 — Misurano il volume gol
            </h2>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              L’accoppiata Over 2.5 / Under 2.5 permette di calcolare il numero
              totale medio di reti attese (λ totale). Unendo λ totale e
              ripartizione 1X2 tramite distribuzione di Poisson bivariata
              Dixon-Coles otteniamo la probabilità che entrambe segnino almeno
              1 gol.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-base font-extrabold text-slate-950">
              03. Quote Opzionali: Over/Under 1.5
            </h2>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              Quando disponibili, Over 1.5 e Under 1.5 rifiniscono la coda bassa
              della distribuzione (risultati 0-0, 1-0 e 0-1), migliorando la
              precisione nei campionati molto chiusi come Algeria, Tunisia,
              Serie C italiana e Argentina.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-base font-extrabold text-slate-950">
              04. Quote Opzionali: GOL / NOGOL del Bookmaker
            </h2>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              Inserendo le quote BTTS offerte dal sito di scommesse,
              QuotaStat calcola l’Expected Value (EV%) confrontando la Quota Equa
              del modello statistico con quella del mercato per segnalare
              eventuali quote di valore.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-300 rounded-xl p-5 space-y-3">
        <div>
          <h2 className="font-display text-base font-extrabold text-slate-950">
            Esempio pratico: stesse identiche quote, 4 campionati diversi
          </h2>
          <p className="text-xs font-bold text-slate-800 mt-0.5">
            Quote ipotetiche di partenza: 1 = 2.25 · X = 3.25 · 2 = 3.10 · Over
            2.5 = 1.85 · Under 2.5 = 1.92
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-950 text-xs">
                <th className="py-2 px-3 font-extrabold">Campionato</th>
                <th className="py-2 px-3 font-extrabold text-right">
                  BTTS Storico
                </th>
                <th className="py-2 px-3 font-extrabold text-right">
                  Soglia GOL
                </th>
                <th className="py-2 px-3 font-extrabold text-right">
                  Max O2.5 GOL
                </th>
                <th className="py-2 px-3 font-extrabold">
                  Comportamento Statistico
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2 px-3 font-bold text-slate-950">
                  Germania · Bundesliga
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  59.4%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≥ 48.5%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≤ 1.96
                </td>
                <td className="py-2 px-3 text-emerald-800 font-bold">
                  GOL netto (Over 2.5 ben dentro soglia offensiva)
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-bold text-slate-950">
                  Italia · Serie A
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  49.5%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≥ 50.7%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≤ 1.83
                </td>
                <td className="py-2 px-3 text-slate-950 font-bold">
                  Bordo soglia: sensibile al rischio 1-0 / 0-0
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-bold text-slate-950">
                  Italia · Serie C
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  41.8%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≥ 53.4%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≤ 1.72
                </td>
                <td className="py-2 px-3 text-rose-800 font-bold">
                  NOGOL (Over 2.5 a 1.85 troppo alto per la Serie C)
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-bold text-slate-950">
                  Algeria · Ligue 1
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  37.8%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≥ 54.5%
                </td>
                <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-950">
                  ≤ 1.67
                </td>
                <td className="py-2 px-3 text-rose-800 font-bold">
                  NOGOL deciso (alta incidenza di 0-0 e clean sheet)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onBackToAnalyzer}
            className="px-4 py-2 text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
          >
            Torna all’Analizzatore Quote
          </button>
        </div>
      </section>
    </div>
  );
}
