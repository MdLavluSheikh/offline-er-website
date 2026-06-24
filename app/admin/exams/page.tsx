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

export default function AdminExams() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", type: "", class_id: "", start_date: "", end_date: "", status: "draft" });

  const fetch = async () => {
    const { data: d } = await supabase.from("exams").select("*, class_rooms(name)").order("created_at", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const handleSave = async () => {
    try {
      await supabase.from("exams").insert(form); toast.success(t("যোগ", "Added")); setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm(t("নিশ্চিত?", "Sure?"))) return;
    await supabase.from("exams").delete().eq("id", id); toast.success(t("মুছে ফেলা", "Deleted")); fetch();
  };

  const columns: Column<any>[] = [
    { key: "name", label: t("পরীক্ষা", "Exam"), sortable: true },
    { key: "type", label: t("ধরন", "Type") },
    { key: "class_rooms", label: t("ক্লাস", "Class"), render: (r) => r.class_rooms?.name || "-" },
    { key: "start_date", label: t("শুরু", "Start Date"), render: (r) => r.start_date ? new Date(r.start_date).toLocaleDateString() : "-" },
    { key: "end_date", label: t("শেষ", "End Date"), render: (r) => r.end_date ? new Date(r.end_date).toLocaleDateString() : "-" },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("পরীক্ষার তালিকা", "Exam List")} actions={<button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন পরীক্ষা", "Add Exam")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["name", "type"]} actions={(r) => (
        <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={t("নতুন পরীক্ষা", "Add Exam")}>
        <div className="space-y-3">
          <input className="input-field" placeholder={t("পরীক্ষার নাম", "Exam Name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input-field" placeholder={t("ধরন", "Type")} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          <input className="input-field" placeholder="Class ID" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} />
          <input className="input-field" type="date" placeholder={t("শুরুর তারিখ", "Start Date")} value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
          <input className="input-field" type="date" placeholder={t("শেষের তারিখ", "End Date")} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">{t("বাতিল", "Cancel")}</button>
            <button onClick={handleSave} className="btn-primary">{t("সংরক্ষণ", "Save")}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
