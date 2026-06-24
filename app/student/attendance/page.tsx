"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";

interface AttendanceRecord {
  id: number;
  date: string;
  status: string;
}

export default function StudentAttendance() {
  const { lang } = useLanguage();
  const { portalId } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!portalId) { setLoading(false); return; }
      try {
        const res = await studentAPI.attendance(portalId);
        setRecords(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch (err) {
        console.error("Failed to fetch attendance:", err);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [portalId]);

  const presentCount = records.filter((r) => r.status === "present" || r.status === "active").length;
  const percentage = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0;

  const columns: Column<AttendanceRecord>[] = [
    { key: "date", label: t("date", lang), sortable: true },
    { key: "status", label: t("status", lang), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title={t("myAttendance", lang)}
        breadcrumbs={[{ label: "dashboard" as any, href: "/student" }, { label: "attendance" as any }]}
      />
      {!loading && records.length > 0 && (
        <div className="card mb-6">
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">{t("attendancePercentage", lang)}:</div>
            <div className="flex-1 bg-gray-100 rounded-full h-2.5 max-w-xs">
              <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
            </div>
            <span className="text-lg font-bold text-primary-600">{percentage}%</span>
          </div>
        </div>
      )}
      <DataTable columns={columns} data={records} loading={loading} searchable={false} pageSize={31} />
    </div>
  );
}
