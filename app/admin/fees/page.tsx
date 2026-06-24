"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";

export default function AdminFees() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ student_id: "", fee_type: "", due_amount: "", paid_amount: "", discount: "", month: "", status: "unpaid" });

  const fetch = async () => {
    const { data: d } = await supabase.from("fees").select("*, students(full_name, student_code)").order("created_at", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const handleSave = async () => {
    try {
      await supabase.from("fees").insert({ ...form, due_amount: Number(form.due_amount), paid_amount: Number(form.paid_amount), discount: Number(form.discount) });
      toast.success("Added"); setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("fees").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "students", label: t("শিক্ষার্থী", "Student"), render: (r) => r.students?.full_name || "-" },
    { key: "fee_type", label: t("ফি টাইপ", "Fee Type") },
    { key: "due_amount", label: t("বকেয়া", "Due"), render: (r) => `$${r.due_amount}` },
    { key: "paid_amount", label: t("পরিশোধিত", "Paid"), render: (r) => `$${r.paid_amount}` },
    { key: "discount", label: t("ছাড়", "Discount"), render: (r) => `$${r.discount || 0}` },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
    { key: "month", label: t("মাস", "Month") },
  ];

  return (
    <div>
      <PageHeader title={t("ফি তালিকা", "Fee List")} actions={<button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন ফি", "Add Fee")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["fee_type", "month"]} actions={(r) => (
        <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={t("নতুন ফি", "Add Fee")}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Student ID" value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} />
          <input className="input-field" placeholder={t("ফি টাইপ", "Fee Type")} value={form.fee_type} onChange={(e) => setForm({ ...form, fee_type: e.target.value })} />
          <input className="input-field" type="number" placeholder={t("বকেয়া", "Due Amount")} value={form.due_amount} onChange={(e) => setForm({ ...form, due_amount: e.target.value })} />
          <input className="input-field" type="number" placeholder={t("পরিশোধিত", "Paid")} value={form.paid_amount} onChange={(e) => setForm({ ...form, paid_amount: e.target.value })} />
          <input className="input-field" type="number" placeholder={t("ছাড়", "Discount")} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
          <input className="input-field" placeholder={t("মাস", "Month")} value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">{t("বাতিল", "Cancel")}</button>
            <button onClick={handleSave} className="btn-primary">{t("সংরক্ষণ", "Save")}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
