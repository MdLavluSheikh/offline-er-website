"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type Lang = "bn" | "en";

interface LangCtx { lang: Lang; toggle: () => void; t: (bn: string, en: string) => string; }

const LangContext = createContext<LangCtx>({
  lang: "bn",
  toggle: () => {},
  t: (bn: string) => bn,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("bn");
  useEffect(() => {
    const stored = localStorage.getItem("lang") as Lang | null;
    if (stored === "en" || stored === "bn") setLang(stored);
  }, []);
  const toggle = useCallback(() => {
    setLang((prev) => {
      const next = prev === "bn" ? "en" : "bn";
      localStorage.setItem("lang", next);
      return next;
    });
  }, []);
  const t = useCallback((bn: string, en: string) => (lang === "bn" ? bn : en), [lang]);
  return <LangContext.Provider value={{ lang, toggle, t }}>{children}</LangContext.Provider>;
}

export function useLanguage() {
  return useContext(LangContext);
}
