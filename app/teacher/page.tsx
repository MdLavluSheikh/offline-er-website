"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { School, BookOpen, Users, Save } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { teacherAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function TeacherDashboard() {
  const { lang } = useLanguage();
  const { portalId, setPortalId, user } = useAuth();
  const searchParams = useSearchParams();
  const needsSetup = searchParams.get("setup") === "1" || !portalId;

  const [data, setData] = useState({ classes: 0, subjects: 0, students: 0 });
  const [loading, setLoading] = useState(true);
  const [teacherInput, setTeacherInput] = useState("");

  const fetchData = useCallback(async () => {
    if (!portalId) return;
    setLoading(true);
    try {
      const [dashRes, classesRes, subjectsRes] = await Promise.all([
        teacherAPI.dashboard(portalId).catch(() => ({ data: {} })),
        teacherAPI.myClasses(portalId).catch(() => ({ data: [] })),
        teacherAPI.mySubjects(portalId).catch(() => ({ data: [] })),
      ]);

      const dash = dashRes.data;
      const cls = Array.isArray(classesRes.data) ? classesRes.data : classesRes.data.data || [];
      const subj = Array.isArray(subjectsRes.data) ? subjectsRes.data : subjectsRes.data.data || [];

      setData({
        classes: dash.total_classes ?? cls.length,
        subjects: dash.total_subjects ?? subj.length,
        students: dash.total_students ?? 0,
      });
    } catch (err) {
      console.error("Failed to fetch teacher dashboard:", err);
    } finally {
      setLoading(false);
    }
  }, [portalId]);

  useEffect(() => { if (portalId) fetchData(); else setLoading(false); }, [portalId, fetchData]);

  const handleSetup = () => {
    if (teacherInput.trim()) {
      setPortalId(teacherInput.trim());
    }
  };

  if (needsSetup && !portalId) {
    return (
      <div>
        <PageHeader title={t("teacherDashboard", lang)} />
        <div className="card max-w-md mx-auto mt-8">
          <h3 className="text-lg font-semibold mb-2">{t("teacherDashboard", lang)}</h3>
          <p className="text-sm text-gray-500 mb-4">Enter your Teacher ID to access the portal</p>
          <div className="flex gap-3">
            <input
              className="input-field"
              value={teacherInput}
              onChange={(e) => setTeacherInput(e.target.value)}
              placeholder="Enter Teacher ID"
              onKeyDown={(e) => e.key === "Enter" && handleSetup()}
            />
            <button onClick={handleSetup} className="btn-primary">
              <Save size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingSpinner />;

  const stats = [
    { label: t("assignedClasses", lang), value: data.classes, icon: School, color: "bg-purple-500" },
    { label: t("assignedSubjects", lang), value: data.subjects, icon: BookOpen, color: "bg-blue-500" },
    { label: t("totalStudentsInClass", lang), value: data.students, icon: Users, color: "bg-green-500" },
  ];

  return (
    <div>
      <PageHeader title={t("teacherDashboard", lang)} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon size={24} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
