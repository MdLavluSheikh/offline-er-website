"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Result {
  id: number;
  exam_name: string;
  subject_name: string;
  marks: number;
  total_marks: number;
  grade?: string;
}

export default function StudentResults() {
  const { lang } = useLanguage();
  const { portalId } = useAuth();
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!portalId) { setLoading(false); return; }
      try {
        const res = await studentAPI.results(portalId);
        setResults(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch (err) {
        console.error("Failed to fetch results:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [portalId]);

  const columns: Column<Result>[] = [
    { key: "exam_name", label: t("examName", lang), sortable: true },
    { key: "subject_name", label: t("selectSubject", lang) },
    { key: "marks", label: t("obtainedMarks", lang), render: (r) => `${r.marks}/${r.total_marks}` },
    { key: "grade", label: t("grade", lang) },
  ];

  return (
    <div>
      <PageHeader
        title={t("myResults", lang)}
        breadcrumbs={[{ label: "dashboard" as any, href: "/student" }, { label: "results" as any }]}
      />
      <DataTable columns={columns} data={results} loading={loading} searchKeys={["exam_name", "subject_name"]} />
    </div>
  );
}
