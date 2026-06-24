"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { parentAPI, adminAPI } from "@/lib/api";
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

export default function ParentResults() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const childId = searchParams.get("child_id");
  const childName = searchParams.get("name");

  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<{ id: number; name: string }[]>([]);
  const [selectedExam, setSelectedExam] = useState("");

  const fetchExams = useCallback(async () => {
    try {
      const res = await adminAPI.exams.list();
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setExams(data);
    } catch (err) {
      console.error("Failed to fetch exams:", err);
    }
  }, []);

  useEffect(() => { fetchExams(); }, [fetchExams]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!childId) return;
      setLoading(true);
      try {
        const res = await parentAPI.results(Number(childId), selectedExam ? Number(selectedExam) : undefined);
        setResults(Array.isArray(res.data) ? res.data : res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch results:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [childId, selectedExam]);

  const columns: Column<Result>[] = [
    { key: "exam_name", label: t("examName", lang), sortable: true },
    { key: "subject_name", label: t("selectSubject", lang) },
    { key: "marks", label: t("obtainedMarks", lang), render: (r) => `${r.marks}/${r.total_marks}` },
    { key: "grade", label: t("grade", lang) },
  ];

  return (
    <div>
      <PageHeader
        title={`${childName || t("childResults", lang)}`}
        breadcrumbs={[
          { label: "dashboard" as any, href: "/parent" },
          { label: "results" as any },
        ]}
      />

      <div className="card mb-6">
        <select
          className="select-field max-w-xs"
          value={selectedExam}
          onChange={(e) => setSelectedExam(e.target.value)}
        >
          <option value="">{t("selectExam", lang)}</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>{exam.name}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={results} loading={loading} />
    </div>
  );
}
