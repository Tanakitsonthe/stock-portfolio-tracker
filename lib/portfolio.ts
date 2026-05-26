export type Position = {
  symbol: string;
  name: string;
  shares: number;
  avgCost: number; // USD per share
  sector: string;
};

export type Quote = {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
};

export type PositionWithQuote = Position & {
  quote: Quote | null;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
};

// NUT's portfolio — แก้ตรงนี้ได้เลย
export const PORTFOLIO: Position[] = [
  { symbol: "NVDA", name: "NVIDIA",      shares: 10,  avgCost: 120 },
  { symbol: "AAPL", name: "Apple",       shares: 5,   avgCost: 180 },
  { symbol: "TSLA", name: "Tesla",       shares: 8,   avgCost: 200 },
  { symbol: "BTC-USD", name: "Bitcoin",  shares: 0.1, avgCost: 60000 },
];

export async function fetchQuote(symbol: string): Promise<Quote | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    if (!meta) return null;
    const price: number = meta.regularMarketPrice ?? 0;
    const prevClose: number = meta.previousClose ?? price;
    const change = price - prevClose;
    const changePercent = prevClose !== 0 ? (change / prevClose) * 100 : 0;
    return { symbol, price, change, changePercent };
  } catch {
    return null;
  }
}

export async function getPortfolioWithQuotes(): Promise<PositionWithQuote[]> {
  const quotes = await Promise.all(PORTFOLIO.map((p) => fetchQuote(p.symbol)));
  return PORTFOLIO.map((pos, i) => {
    const quote = quotes[i];
    const price = quote?.price ?? pos.avgCost;
    const marketValue = price * pos.shares;
    const costBasis = pos.avgCost * pos.shares;
    const gainLoss = marketValue - costBasis;
    const gainLossPercent = costBasis !== 0 ? (gainLoss / costBasis) * 100 : 0;
    return { ...pos, quote, marketValue, gainLoss, gainLossPercent };
  });
}
