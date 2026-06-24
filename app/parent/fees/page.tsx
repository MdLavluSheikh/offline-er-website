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

interface FeeRecord {
  id: number;
  fee_name?: string;
  amount: number;
  paid_amount: number;
  due_amount: number;
  due_date: string;
  payment_date?: string;
  status: string;
}

export default function ParentFees() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const childId = searchParams.get("child_id");
  const childName = searchParams.get("name");

  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!childId) return;
      setLoading(true);
      try {
        const res = await parentAPI.fees(Number(childId));
        setFees(Array.isArray(res.data) ? res.data : res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch fees:", err);
        setFees([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [childId]);

  const columns: Column<FeeRecord>[] = [
    { key: "fee_name", label: t("feeManagement", lang) },
    { key: "amount", label: t("totalFees", lang), render: (r) => `$${r.amount}` },
    { key: "paid_amount", label: t("paidAmount", lang), render: (r) => `$${r.paid_amount}` },
    { key: "due_amount", label: t("dueAmount", lang), render: (r) => <span className="text-red-600 font-medium">${r.due_amount}</span> },
    { key: "due_date", label: t("dueDate", lang) },
    { key: "payment_date", label: t("paymentDate", lang) },
    {
      key: "status",
      label: t("status", lang),
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  const totalDue = fees.reduce((sum, f) => sum + (f.due_amount || 0), 0);

  return (
    <div>
      <PageHeader
        title={`${childName || t("childFees", lang)}`}
        breadcrumbs={[
          { label: "dashboard" as any, href: "/parent" },
          { label: "fees" as any },
        ]}
      />

      {!loading && fees.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <p className="text-sm text-gray-500">{t("totalFees", lang)}</p>
            <p className="text-2xl font-bold">${fees.reduce((s, f) => s + (f.amount || 0), 0)}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500">{t("paidAmount", lang)}</p>
            <p className="text-2xl font-bold text-green-600">${fees.reduce((s, f) => s + (f.paid_amount || 0), 0)}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500">{t("dueAmount", lang)}</p>
            <p className="text-2xl font-bold text-red-600">${totalDue}</p>
          </div>
        </div>
      )}

      <DataTable columns={columns} data={fees} loading={loading} searchable={false} />
    </div>
  );
}
