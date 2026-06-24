"use client";

import React from "react";
import Sidebar from "@/components/Sidebar";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { useAuth } from "@/contexts/AuthContext";
import { redirect } from "next/navigation";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { lang, toggle: toggleLang } = useLanguage();
  const { isAuthenticated, role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!isAuthenticated) redirect("/login");
  if (role !== "teacher") redirect(`/${role === "school_admin" ? "admin" : role}`);

  return (
    <div className="min-h-screen flex">
      <Sidebar role="teacher" />
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100">
          <div className="flex items-center justify-end px-6 py-3">
            <button
              onClick={toggleLang}
              className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 text-sm rounded-lg transition-colors"
            >
              {lang === "bn" ? t("en", lang) : t("bn", lang)}
            </button>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
