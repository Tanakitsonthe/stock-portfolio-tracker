import { getPortfolioWithQuotes, type PositionWithQuote } from "@/lib/portfolio";

export const revalidate = 300;

export default async function PortfolioPage() {
  const positions = await getPortfolioWithQuotes();

  const totalValue = positions.reduce((s, p) => s + p.marketValue, 0);
  const totalCost = positions.reduce((s, p) => s + p.avgCost * p.shares, 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent = totalCost !== 0 ? (totalGainLoss / totalCost) * 100 : 0;
  const isUp = totalGainLoss >= 0;

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Portfolio</p>
        <h1 className="text-4xl font-bold tabular-nums">
          ${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </h1>
        <p className={`mt-1 text-sm font-medium ${isUp ? "text-emerald-400" : "text-red-400"}`}>
          {isUp ? "+" : ""}${totalGainLoss.toFixed(2)} ({isUp ? "+" : ""}{totalGainLossPercent.toFixed(2)}%) all time
        </p>
      </div>

      {/* Holdings */}
      <section>
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">Holdings</h2>
        <ul className="space-y-2">
          {positions.map((pos) => (
            <PositionCard key={pos.symbol} pos={pos} />
          ))}
        </ul>
      </section>

      <p className="mt-10 text-center text-xs text-zinc-600">
        ราคาอัปเดตทุก 5 นาที · Yahoo Finance
      </p>
    </main>
  );
}

function PositionCard({ pos }: { pos: PositionWithQuote }) {
  const isUp = pos.gainLoss >= 0;
  const priceUp = (pos.quote?.change ?? 0) >= 0;

  return (
    <li className="bg-zinc-900 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm">{pos.symbol}</span>
          <span className="text-xs text-zinc-500 truncate">{pos.name}</span>
        </div>
        <p className="text-xs text-zinc-500 mt-0.5">
          {pos.shares} shares · avg ${pos.avgCost.toLocaleString()}
        </p>
      </div>

      <div className="text-right shrink-0">
        <p className="font-semibold text-sm">
          ${pos.marketValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className={`text-xs font-medium ${isUp ? "text-emerald-400" : "text-red-400"}`}>
          {isUp ? "+" : ""}{pos.gainLossPercent.toFixed(1)}%
        </p>
        {pos.quote && (
          <p className={`text-[10px] ${priceUp ? "text-emerald-500" : "text-red-500"}`}>
            ${pos.quote.price.toFixed(2)} ({priceUp ? "+" : ""}{pos.quote.changePercent.toFixed(2)}% today)
          </p>
        )}
      </div>
    </li>
  );
}
