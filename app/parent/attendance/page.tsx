"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { parentAPI } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";

interface AttendanceRecord {
  id: number;
  date: string;
  status: string;
}

const months = [
  { value: "1", label: "January" }, { value: "2", label: "February" },
  { value: "3", label: "March" }, { value: "4", label: "April" },
  { value: "5", label: "May" }, { value: "6", label: "June" },
  { value: "7", label: "July" }, { value: "8", label: "August" },
  { value: "9", label: "September" }, { value: "10", label: "October" },
  { value: "11", label: "November" }, { value: "12", label: "December" },
];

export default function ParentAttendance() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const childId = searchParams.get("child_id");
  const childName = searchParams.get("name");

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));

  useEffect(() => {
    const fetch = async () => {
      if (!childId) return;
      setLoading(true);
      try {
        const res = await parentAPI.attendance(Number(childId), year, month);
        setRecords(Array.isArray(res.data) ? res.data : res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch attendance:", err);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [childId, month, year]);

  const presentCount = records.filter((r) => r.status === "present" || r.status === "active").length;
  const percentage = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0;

  const columns: Column<AttendanceRecord>[] = [
    { key: "date", label: t("date", lang), sortable: true },
    {
      key: "status",
      label: t("status", lang),
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title={`${childName || t("childAttendance", lang)}`}
        breadcrumbs={[
          { label: "dashboard" as any, href: "/parent" },
          { label: "attendance" as any },
        ]}
      />

      <div className="card mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("month", lang)}</label>
            <select className="select-field" value={month} onChange={(e) => setMonth(e.target.value)}>
              {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("year", lang)}</label>
            <input type="number" className="input-field w-24" value={year} onChange={(e) => setYear(e.target.value)} />
          </div>
          <div className="text-sm text-gray-500">
            {t("attendancePercentage", lang)}: <span className="font-semibold text-primary-600">{percentage}%</span>
          </div>
        </div>
      </div>

      <DataTable columns={columns} data={records} loading={loading} searchable={false} pageSize={31} />
    </div>
  );
}
