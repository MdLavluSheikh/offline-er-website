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

export default function AdminTeachers() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ teacher_code: "", full_name: "", phone: "", email: "", designation: "", status: "active" });

  const fetch = async () => {
    setLoading(true);
    const { data: d } = await supabase.from("teachers").select("*").order("created_at", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ teacher_code: "", full_name: "", phone: "", email: "", designation: "", status: "active" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ teacher_code: item.teacher_code || "", full_name: item.full_name || "", phone: item.phone || "", email: item.email || "", designation: item.designation || "", status: item.status || "active" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("teachers").update(form).eq("id", edit.id); toast.success(t("আপডেট", "Updated")); }
      else { await supabase.from("teachers").insert(form); toast.success(t("যোগ", "Added")); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("নিশ্চিত?", "Are you sure?"))) return;
    await supabase.from("teachers").delete().eq("id", id);
    toast.success(t("মুছে ফেলা", "Deleted")); fetch();
  };

  const columns: Column<any>[] = [
    { key: "teacher_code", label: t("কোড", "Code") },
    { key: "full_name", label: t("নাম", "Name"), sortable: true },
    { key: "phone", label: t("ফোন", "Phone") },
    { key: "email", label: "Email" },
    { key: "designation", label: t("পদবি", "Designation") },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("শিক্ষক তালিকা", "Teacher List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন শিক্ষক", "Add Teacher")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["full_name", "teacher_code", "email"]} actions={(r) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button>
          <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
        </div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? t("সম্পাদনা", "Edit Teacher") : t("নতুন শিক্ষক", "Add Teacher")}>
        <div className="space-y-3">
          <input className="input-field" placeholder={t("পূর্ণ নাম", "Full Name")} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className="input-field" placeholder={t("শিক্ষক কোড", "Teacher Code")} value={form.teacher_code} onChange={(e) => setForm({ ...form, teacher_code: e.target.value })} />
          <input className="input-field" placeholder={t("ফোন", "Phone")} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input-field" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input-field" placeholder={t("পদবি", "Designation")} value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">{t("বাতিল", "Cancel")}</button>
            <button onClick={handleSave} className="btn-primary">{t("সংরক্ষণ", "Save")}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
