async function fetchMarketQuotes() {
  const christmasMint = "D7MyAD7k3AqJpg4uxjUcmL51EDHrEsJxkjUynsxcpump";
  const sources = [
    `https://api.dexscreener.com/token-pairs/v1/solana/${christmasMint}`,
    "https://api.dexscreener.com/latest/dex/search?q=SOL%20USDC",
    "https://api.dexscreener.com/latest/dex/search?q=JUP%20USDC",
    "https://api.dexscreener.com/latest/dex/search?q=BONK%20USDC",
    "https://api.dexscreener.com/latest/dex/search?q=WIF%20USDC"
  ];
  const results = await Promise.all(sources.map(async (url) => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" } });
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : Array.isArray(data?.pairs) ? data.pairs : [];
    } catch { return []; }
  }));
  const names = ["Christmasx", "Solana", "Jupiter", "Bonk", "dogwifhat"];
  const symbols = ["CHRISTMASX", "SOL", "JUP", "BONK", "WIF"];
  const markets = results.map((pairs, index) => {
    const solana = pairs.filter((pair) => pair?.chainId === "solana" && Number.isFinite(Number(pair.priceUsd)) && Number(pair.priceUsd) > 0 && (index === 0 ? pair.baseToken?.address === christmasMint : pair.baseToken?.symbol?.toUpperCase() === symbols[index]));
    const pair = solana.sort((a, b) => Number(b.liquidity?.usd || 0) - Number(a.liquidity?.usd || 0))[0];
    if (!pair) return null;
    return {
      id: symbols[index].toLowerCase(), name: names[index], symbol: symbols[index],
      mint: index === 0 ? christmasMint : pair.baseToken?.address,
      pool: pair.pairAddress, priceUsd: Number(pair.priceUsd), change24h: Number(pair.priceChange?.h24 || 0),
      marketCap: Number(pair.marketCap || pair.fdv || 0), volume24h: Number(pair.volume?.h24 || 0),
      liquidity: Number(pair.liquidity?.usd || 0), url: pair.url
    };
  }).filter((item) => item && Number.isFinite(item.priceUsd));
  return { markets, provider: "DexScreener", updatedAt: Date.now() };
}
