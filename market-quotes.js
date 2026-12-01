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
  const names = ["Christmax", "Solana", "Jupiter", "Bonk", "dogwifhat"];
  const symbols = ["CHRISTMAX", "SOL", "JUP", "BONK", "WIF"];
  const fromDex = results.map((pairs, index) => {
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
  });
  // DexScreener sometimes refuses shared server IPs (HTTP 429). Any coin it did not return is filled in from GeckoTerminal.
  const mints = [christmasMint, "So11111111111111111111111111111111111111112", "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm"];
  const fromGecko = async (index) => {
    try {
      const response = await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${mints[index]}?include=top_pools`, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" } });
      if (!response.ok) { debug.push(`gecko ${response.status}`); return null; }
      const data = await response.json();
      const token = data?.data?.attributes;
      const pool = (data?.included || []).find((item) => item?.type === "pool");
      const priceUsd = Number(token?.price_usd);
      if (!(priceUsd > 0) || !pool?.attributes?.address) return null;
      return {
        id: symbols[index].toLowerCase(), name: names[index], symbol: symbols[index], mint: mints[index],
        pool: pool.attributes.address, priceUsd, change24h: Number(pool.attributes.price_change_percentage?.h24 || 0),
        marketCap: Number(token.market_cap_usd || token.fdv_usd || 0), volume24h: Number(token.volume_usd?.h24 || 0),
        liquidity: Number(pool.attributes.reserve_in_usd || 0), url: `https://dexscreener.com/solana/${pool.attributes.address}`
      };
    } catch (error) { debug.push(`gecko ${String(error?.message || error).slice(0, 40)}`); return null; }
  };
  const debug = [];
  // Last resort: Jupiter's price API (price and 24h change only).
  const fromJupiter = async () => {
    try {
      const response = await fetch(`https://lite-api.jup.ag/price/v3?ids=${mints.join(",")}`, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" } });
      if (!response.ok) { debug.push(`jupiter ${response.status}`); return {}; }
      return await response.json();
    } catch (error) { debug.push(`jupiter ${String(error?.message || error).slice(0, 40)}`); return {}; }
  };
  let usedGecko = false;
  const filled = await Promise.all(fromDex.map(async (item, index) => {
    if (item && Number.isFinite(item.priceUsd)) return item;
    const backup = await fromGecko(index);
    if (backup) usedGecko = true;
    return backup;
  }));
  let usedJupiter = false;
  if (filled.some((item) => !item)) {
    const prices = await fromJupiter();
    filled.forEach((item, index) => {
      const row = prices?.[mints[index]];
      if (item || !(Number(row?.usdPrice) > 0)) return;
      usedJupiter = true;
      filled[index] = { id: symbols[index].toLowerCase(), name: names[index], symbol: symbols[index], mint: mints[index], pool: "", priceUsd: Number(row.usdPrice), change24h: Number(row.priceChange24h || 0), marketCap: 0, volume24h: 0, liquidity: Number(row.liquidity || 0), url: `https://dexscreener.com/solana/${mints[index]}` };
    });
  }
  const markets = filled.filter((item) => item && Number.isFinite(item.priceUsd));
  const provider = ["DexScreener", usedGecko && "GeckoTerminal", usedJupiter && "Jupiter"].filter(Boolean).join(", ");
  return { markets, provider, updatedAt: Date.now(), debug };
}
