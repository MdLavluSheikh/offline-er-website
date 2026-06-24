"use client";

import React, { useEffect, useState, useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { teacherAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

interface ClassItem {
  id: number;
  name: string;
  section?: string;
  student_count?: number;
}

interface Student {
  id: number;
  name: string;
  student_code: string;
  phone?: string;
}

export default function TeacherClasses() {
  const { lang } = useLanguage();
  const { portalId } = useAuth();

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  const fetchClasses = useCallback(async () => {
    if (!portalId) return;
    try {
      const res = await teacherAPI.myClasses(portalId);
      setClasses(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch classes:", err);
    } finally {
      setLoading(false);
    }
  }, [portalId]);

  useEffect(() => { fetchClasses(); }, [fetchClasses]);

  const viewStudents = async (cls: ClassItem) => {
    setSelectedClass(cls);
    setStudentsLoading(true);
    try {
      const res = await teacherAPI.students(cls.id);
      setStudents(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setStudentsLoading(false);
    }
  };

  const columns: Column<ClassItem>[] = [
    { key: "name", label: t("className", lang), sortable: true },
    { key: "section", label: t("section", lang) },
    { key: "student_count", label: t("totalStudentsInClass", lang) },
  ];

  const studentColumns: Column<Student>[] = [
    { key: "student_code", label: t("studentCode", lang) },
    { key: "name", label: t("studentName", lang), sortable: true },
    { key: "phone", label: t("phone", lang) },
  ];

  if (loading) return <LoadingSpinner />;

  if (selectedClass) {
    return (
      <div>
        <PageHeader
          title={`${selectedClass.name} - ${t("classDetails", lang)}`}
          breadcrumbs={[
            { label: "dashboard" as any, href: "/teacher" },
            { label: "myClasses" as any, href: "/teacher/classes" },
            { label: selectedClass.name as any },
          ]}
          actions={
            <button onClick={() => setSelectedClass(null)} className="btn-secondary flex items-center gap-2">
              <ArrowLeft size={18} />
              {t("back", lang)}
            </button>
          }
        />
        <DataTable columns={studentColumns} data={students} loading={studentsLoading} searchKeys={["name", "student_code"]} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("myClasses", lang)}
        breadcrumbs={[{ label: "dashboard" as any, href: "/teacher" }, { label: "myClasses" as any }]}
      />
      {classes.length === 0 && !loading ? (
        <EmptyState message={t("noData", lang)} />
      ) : (
        <DataTable columns={columns} data={classes} searchKeys={["name", "section"]} onRowClick={viewStudents} />
      )}
    </div>
  );
}
