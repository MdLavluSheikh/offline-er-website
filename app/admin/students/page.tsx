"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";

export default function AdminStudents() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ student_code: "", full_name: "", email: "", class_id: "", section: "", phone: "", status: "active" });

  const fetch = async () => {
    setLoading(true);
    const { data: d } = await supabase.from("students").select("*, class_rooms(name)").order("created_at", { ascending: false });
    setData(d || []);
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ student_code: "", full_name: "", email: "", class_id: "", section: "", phone: "", status: "active" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ student_code: item.student_code || "", full_name: item.full_name || "", email: item.email || "", class_id: item.class_id || "", section: item.section || "", phone: item.phone || "", status: item.status || "active" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) {
        const { error } = await supabase.from("students").update(form).eq("id", edit.id);
        if (error) throw error;
        toast.success(t("আপডেট করা হয়েছে", "Updated"));
      } else {
        const { error } = await supabase.from("students").insert(form);
        if (error) throw error;
        toast.success(t("যোগ করা হয়েছে", "Added"));
      }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("নিশ্চিত?", "Are you sure?"))) return;
    await supabase.from("students").delete().eq("id", id);
    toast.success(t("মুছে ফেলা হয়েছে", "Deleted"));
    fetch();
  };

  const columns: Column<any>[] = [
    { key: "student_code", label: t("কোড", "Code") },
    { key: "full_name", label: t("নাম", "Name"), sortable: true },
    { key: "email", label: "Email" },
    { key: "class_rooms", label: t("ক্লাস", "Class"), render: (r) => r.class_rooms?.name || "-" },
    { key: "section", label: t("শাখা", "Section") },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("শিক্ষার্থী তালিকা", "Student List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন শিক্ষার্থী", "Add Student")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["full_name", "student_code", "email"]} actions={(r) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button>
          <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
        </div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? t("সম্পাদনা", "Edit Student") : t("নতুন শিক্ষার্থী", "Add Student")}>
        <div className="space-y-3">
          <input className="input-field" placeholder={t("পূর্ণ নাম", "Full Name")} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className="input-field" placeholder={t("শিক্ষার্থী কোড", "Student Code")} value={form.student_code} onChange={(e) => setForm({ ...form, student_code: e.target.value })} />
          <input className="input-field" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input-field" placeholder={t("ফোন", "Phone")} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input-field" placeholder="Class ID" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} />
          <input className="input-field" placeholder={t("শাখা", "Section")} value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">{t("বাতিল", "Cancel")}</button>
            <button onClick={handleSave} className="btn-primary">{t("সংরক্ষণ", "Save")}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
