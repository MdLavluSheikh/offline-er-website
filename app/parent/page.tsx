"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Users, Save } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { parentAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Child {
  id: number;
  student_code: string;
  full_name?: string;
  name?: string;
  class_name?: string;
}

export default function ParentDashboard() {
  const { lang } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { portalId, setPortalId } = useAuth();
  const needsSetup = searchParams.get("setup") === "1" || !portalId;

  const [phone, setPhone] = useState(portalId || "");
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchChildren = async () => {
    if (!phone.trim()) return;
    setLoading(true);
    setSearched(true);
    setPortalId(phone.trim());
    try {
      const res = await parentAPI.children(phone);
      const data = res.data?.children ?? res.data?.data ?? res.data ?? [];
      setChildren(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch children:", err);
      setChildren([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (portalId && !searched) {
      setPhone(portalId);
      fetchChildren();
    }
  }, [portalId]);

  const columns: Column<Child>[] = [
    { key: "student_code", label: t("studentCode", lang) },
    { key: "full_name", label: t("studentName", lang), sortable: true, render: (r) => r.full_name || r.name || "-" },
    { key: "class_name", label: t("studentClass", lang) },
  ];

  return (
    <div>
      <PageHeader title={t("parentDashboard", lang)} />

      {needsSetup && (
        <div className="card mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">{t("enterPhone", lang)}</label>
          <div className="flex gap-3">
            <input
              type="tel"
              className="input-field max-w-xs"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phonePlaceholder", lang)}
              onKeyDown={(e) => e.key === "Enter" && fetchChildren()}
            />
            <button onClick={fetchChildren} disabled={loading} className="btn-primary">
              {loading ? t("loading", lang) : t("viewChildren", lang)}
            </button>
          </div>
        </div>
      )}

      {loading && <LoadingSpinner />}

      {!loading && searched && (
        <DataTable
          columns={columns}
          data={children}
          searchKeys={["full_name", "name", "student_code"]}
          onRowClick={(child) =>
            router.push(`/parent/results?child_id=${child.id}&name=${encodeURIComponent(child.full_name || child.name || "")}`)
          }
          emptyMessage={t("noData", lang)}
          emptyIcon={Users}
        />
      )}
    </div>
  );
}
