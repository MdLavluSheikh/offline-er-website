"use client";

import React, { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";

const tabs = [
  { key: "attendance", labelBn: "উপস্থিতি রিপোর্ট", labelEn: "Attendance Report" },
  { key: "fees", labelBn: "ফি রিপোর্ট", labelEn: "Fee Report" },
  { key: "results", labelBn: "পরীক্ষার ফলাফল", labelEn: "Exam Result Report" },
];

export default function AdminReports() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("attendance");

  const content = {
    attendance: {
      summary: [
        { label: t("মোট শিক্ষার্থী", "Total Students"), value: "—" },
        { label: t("গড় উপস্থিতি", "Avg Attendance"), value: "—" },
        { label: t("আজকের উপস্থিতি", "Today's Present"), value: "—" },
      ],
      chart: t("উপস্থিতি চার্ট", "Attendance Chart"),
    },
    fees: {
      summary: [
        { label: t("মোট ফি", "Total Fees"), value: "—" },
        { label: t("সংগ্রহ", "Collected"), value: "—" },
        { label: t("বকেয়া", "Due"), value: "—" },
      ],
      chart: t("ফি চার্ট", "Fee Chart"),
    },
    results: {
      summary: [
        { label: t("মোট শিক্ষার্থী", "Total Students"), value: "—" },
        { label: t("পাস", "Passed"), value: "—" },
        { label: t("ফেল", "Failed"), value: "—" },
      ],
      chart: t("ফলাফল চার্ট", "Result Chart"),
    },
  };

  const tab = content[activeTab as keyof typeof content];

  return (
    <div>
      <PageHeader title={t("রিপোর্ট", "Reports")} />
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map((tb) => (
          <button key={tb.key} onClick={() => setActiveTab(tb.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === tb.key ? "bg-white text-primary-600 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>
            {t(tb.labelBn, tb.labelEn)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {tab.summary.map((s, i) => (
          <div key={i} className="card"><p className="text-sm text-gray-500 mb-1">{s.label}</p><p className="text-2xl font-bold">{s.value}</p></div>
        ))}
      </div>
      <div className="card">
        <h3 className="font-semibold mb-4">{tab.chart}</h3>
        <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 text-sm">
          {t("চার্ট প্রদর্শিত হবে", "Chart will be displayed here")}
        </div>
      </div>
    </div>
  );
}
