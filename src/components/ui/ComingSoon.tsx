"use client";

import Link from "next/link";
import { ArrowLeft, Hammer } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ComingSoonProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  isNotFound?: boolean;
}

/** Placeholder / 404 page with localization support. */
export function ComingSoon({
  eyebrow,
  title,
  description,
  backHref = "/",
  backLabel,
  isNotFound = false,
}: ComingSoonProps) {
  const { t } = useLanguage();
  const resolvedEyebrow = eyebrow ?? (isNotFound ? "404" : t.comingSoon.defaultEyebrow);
  const resolvedTitle = title ?? t.comingSoon.notFoundTitle;
  const resolvedDescription =
    description ??
    (isNotFound ? t.comingSoon.notFoundDescription : t.comingSoon.defaultDescription);
  const resolvedBackLabel = backLabel ?? t.comingSoon.defaultBackLabel;

  return (
    <section className="relative min-h-[70vh] flex items-center justify-center pt-32 pb-20 px-4">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-accent-glow opacity-20 blur-[120px] pointer-events-none" />
      <div className="relative glass-card max-w-lg w-full text-center p-10 rounded-card-lg border border-border">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-5">
          <Hammer className="w-6 h-6" />
        </div>
        <span className="text-xs font-semibold text-accent tracking-widest uppercase">
          {resolvedEyebrow}
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-text">{resolvedTitle}</h1>
        <p className="mt-3 text-sm text-text-muted leading-relaxed">{resolvedDescription}</p>
        <Link
          href={backHref}
          className="mt-8 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-surface-2 border border-border text-sm text-text hover:border-accent/40 hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{resolvedBackLabel}</span>
        </Link>
      </div>
    </section>
  );
}
