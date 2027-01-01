import { useEngineStore } from "@/stores/engineStore";
import { ratesExpireAt } from "@/lib/currency";
import { IconButton } from "@/components/ui/icon-button";

export function RateStatus() {
  const { snapshot, status, loadCurrencyRates } = useEngineStore();
  const loading = status === "loading";
  const expired = snapshot && ratesExpireAt(snapshot) <= Date.now();
  const fallback = status === "failed" || expired;
  const updated = snapshot && new Date(snapshot.published ?? snapshot.timestamp).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
  let message = "Rates unavailable";
  if (loading) message = "Updating rates…";
  else if (snapshot) {
    const prefix = status === "failed" ? "Refresh failed · Cached" : expired ? "Stale" : status === "cached" ? "Cached" : "Rates";
    message = prefix + (snapshot.published ? " · As of " : " · Fetched ") + updated;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border-subtle py-2 text-[11px] text-text-muted">
      <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer" className="hover:text-accent hover:underline">
        Rates by ExchangeRate-API
      </a>
      <div className="flex items-center gap-1">
        <span role="status" className={fallback ? "text-text-secondary" : ""}>{message}</span>
        <IconButton tooltip="Refresh rates" aria-label="Refresh rates" disabled={loading} onClick={() => loadCurrencyRates(true)}>
          <svg className={loading ? "animate-spin" : ""} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
