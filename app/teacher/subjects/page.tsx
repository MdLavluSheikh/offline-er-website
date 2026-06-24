"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { teacherAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

interface Subject {
  id: number;
  name: string;
  code?: string;
  class_name?: string;
  total_marks?: number;
  type?: string;
}

export default function TeacherSubjects() {
  const { lang } = useLanguage();
  const { portalId } = useAuth();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!portalId) { setLoading(false); return; }
      try {
        const res = await teacherAPI.mySubjects(portalId);
        setSubjects(Array.isArray(res.data) ? res.data : res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch subjects:", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [portalId]);

  const columns: Column<Subject>[] = [
    { key: "name", label: t("subjects", lang), sortable: true },
    { key: "code", label: t("studentCode", lang) },
    { key: "class_name", label: t("className", lang) },
    { key: "total_marks", label: t("totalMarks", lang) },
    { key: "type", label: t("examType", lang) },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title={t("mySubjects", lang)}
        breadcrumbs={[{ label: "dashboard" as any, href: "/teacher" }, { label: "mySubjects" as any }]}
      />
      {subjects.length === 0 && !loading ? (
        <EmptyState message={t("noData", lang)} />
      ) : (
        <DataTable columns={columns} data={subjects} searchKeys={["name", "code", "class_name"]} />
      )}
    </div>
  );
}
