"use client";

import { useEffect, useState } from "react";
import { Search, Printer, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { legalTranslations } from "@/lib/i18n/legal";

/**
 * Client controls for the Terms of Use page.
 * Filters rule cards (elements with id `r-N`) by their text content and offers Print/PDF.
 */
export function LegalControls() {
  const { locale } = useLanguage();
  const c = legalTranslations[locale].controls;
  const [query, setQuery] = useState("");
  const [matchCount, setMatchCount] = useState<number | null>(null);

  useEffect(() => {
    const root = document.getElementById("legal-root");
    if (!root) return;

    const q = query.trim().toLowerCase();
    let count = 0;
    root.querySelectorAll<HTMLElement>('[id^="r-"]').forEach((el) => {
      const match = !q || (el.textContent ?? "").toLowerCase().includes(q);
      el.style.display = match ? "" : "none";
      if (match) count++;
    });
    setMatchCount(q ? count : null);
  }, [query, locale]);

  return (
    <div className="glass-card p-4 rounded-2xl border border-border/80 mb-10 flex flex-col gap-3 print:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          <input
            type="search"
            placeholder={c.searchPlaceholder}
            aria-label={c.searchAria}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-11 bg-surface-2 border border-border rounded-xl pl-10 pr-9 text-sm text-text placeholder:text-text-muted/70 focus:outline-none focus:border-accent/70 hover:border-accent/35 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={c.clearSearchAria}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="h-11 px-4 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-accent hover:border-accent/40 transition-colors inline-flex items-center gap-2 text-xs sm:text-sm font-medium shrink-0"
          title={c.printTitle}
          aria-label={c.printTitle}
        >
          <Printer className="w-4 h-4" />
          <span className="hidden sm:inline">{c.printTitle}</span>
        </button>
      </div>

      {matchCount !== null && (
        <p className="text-xs text-text-muted" aria-live="polite">
          {matchCount > 0 ? (
            <>
              {c.foundPrefix}{" "}
              <span className="text-accent font-semibold">{matchCount}</span>{" "}
              {c.foundSuffix} &quot;{query}&quot;
            </>
          ) : (
            <>
              {c.notFoundPrefix} &quot;{query}&quot;
            </>
          )}
        </p>
      )}
    </div>
  );
}
