"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import Modal from "@/components/Modal";

export default function AdminClasses() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ name: "", section: "", class_teacher: "", academic_year: "", capacity: "" });

  const fetch = async () => {
    setLoading(true);
    const { data: d } = await supabase.from("class_rooms").select("*").order("name");
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ name: "", section: "", class_teacher: "", academic_year: "", capacity: "" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ name: item.name || "", section: item.section || "", class_teacher: item.class_teacher || "", academic_year: item.academic_year || "", capacity: item.capacity || "" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("class_rooms").update(form).eq("id", edit.id); toast.success(t("আপডেট", "Updated")); }
      else { await supabase.from("class_rooms").insert(form); toast.success(t("যোগ", "Added")); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("নিশ্চিত?", "Are you sure?"))) return;
    await supabase.from("class_rooms").delete().eq("id", id);
    toast.success(t("মুছে ফেলা", "Deleted")); fetch();
  };

  const columns: Column<any>[] = [
    { key: "name", label: t("ক্লাস", "Class"), sortable: true },
    { key: "section", label: t("শাখা", "Section") },
    { key: "class_teacher", label: t("শ্রেণি শিক্ষক", "Class Teacher") },
    { key: "academic_year", label: t("শিক্ষাবর্ষ", "Academic Year") },
    { key: "capacity", label: t("ধারণক্ষমতা", "Capacity") },
  ];

  return (
    <div>
      <PageHeader title={t("ক্লাস তালিকা", "Class List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন ক্লাস", "Add Class")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["name", "section", "class_teacher"]} actions={(r) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button>
          <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
        </div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? t("সম্পাদনা", "Edit Class") : t("নতুন ক্লাস", "Add Class")}>
        <div className="space-y-3">
          <input className="input-field" placeholder={t("ক্লাসের নাম", "Class Name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input-field" placeholder={t("শাখা", "Section")} value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
          <input className="input-field" placeholder={t("শ্রেণি শিক্ষক", "Class Teacher")} value={form.class_teacher} onChange={(e) => setForm({ ...form, class_teacher: e.target.value })} />
          <input className="input-field" placeholder={t("শিক্ষাবর্ষ", "Academic Year")} value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} />
          <input className="input-field" type="number" placeholder={t("ধারণক্ষমতা", "Capacity")} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">{t("বাতিল", "Cancel")}</button>
            <button onClick={handleSave} className="btn-primary">{t("সংরক্ষণ", "Save")}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
