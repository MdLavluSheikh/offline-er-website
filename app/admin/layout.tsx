"use client";

import React from "react";
import Sidebar from "@/components/Sidebar";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { redirect } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { lang, toggle, t } = useLanguage();
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>;
  if (!isAuthenticated) redirect("/login");
  if (role !== "school_admin") redirect(`/${role === "teacher" ? "teacher" : role === "parent" ? "parent" : "student"}`);
  return (
    <div className="min-h-screen flex">
      <Sidebar role="admin" />
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100">
          <div className="flex items-center justify-end px-6 py-3">
            <button onClick={toggle} className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 text-sm rounded-lg">{lang === "bn" ? "English" : "বাংলা"}</button>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
