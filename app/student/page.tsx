"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileSpreadsheet, CalendarCheck, DollarSign, User, Save } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import LoadingSpinner from "@/components/LoadingSpinner";

interface DashboardData {
  name?: string;
  student_code?: string;
  class_name?: string;
  total_results?: number;
  attendance_percentage?: number;
  fee_due?: number;
}

export default function StudentDashboard() {
  const { lang } = useLanguage();
  const { portalId, setPortalId } = useAuth();
  const searchParams = useSearchParams();
  const needsSetup = searchParams.get("setup") === "1" || !portalId;

  const [data, setData] = useState<DashboardData>({});
  const [loading, setLoading] = useState(true);
  const [codeInput, setCodeInput] = useState("");

  const studentCode = portalId;

  useEffect(() => {
    const fetch = async () => {
      if (!studentCode) { setLoading(false); return; }
      try {
        const res = await studentAPI.dashboard(studentCode);
        setData(res.data || {});
      } catch (err) {
        console.error("Failed to fetch dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [studentCode]);

  if (needsSetup && !studentCode) {
    return (
      <div>
        <PageHeader title={t("studentDashboard", lang)} />
        <div className="card max-w-md mx-auto mt-8">
          <h3 className="text-lg font-semibold mb-2">{t("studentDashboard", lang)}</h3>
          <p className="text-sm text-gray-500 mb-4">Enter your Student Code to access the portal</p>
          <div className="flex gap-3">
            <input
              className="input-field"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="e.g. STU001"
              onKeyDown={(e) => e.key === "Enter" && codeInput.trim() && setPortalId(codeInput.trim())}
            />
            <button onClick={() => codeInput.trim() && setPortalId(codeInput.trim())} className="btn-primary">
              <Save size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingSpinner />;

  const stats = [
    { label: t("myResults", lang), value: data.total_results ?? "-", icon: FileSpreadsheet, color: "bg-blue-500", link: "/student/results" },
    { label: t("attendancePercentage", lang), value: data.attendance_percentage != null ? `${data.attendance_percentage}%` : "-", icon: CalendarCheck, color: "bg-green-500", link: "/student/attendance" },
    { label: t("dueAmount", lang), value: data.fee_due != null ? `$${data.fee_due}` : "-", icon: DollarSign, color: data.fee_due && data.fee_due > 0 ? "bg-red-500" : "bg-gray-500", link: "/student/fees" },
  ];

  return (
    <div>
      <PageHeader title={t("studentDashboard", lang)} />

      {data.name && (
        <div className="card mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center">
              <User size={28} className="text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{data.name}</h2>
              <p className="text-sm text-gray-500">{data.student_code} {data.class_name ? `| ${data.class_name}` : ""}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.link}>
              <div className="card hover:shadow-md transition-shadow cursor-pointer">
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
            </Link>
          );
        })}
      </div>
    </div>
  );
}
