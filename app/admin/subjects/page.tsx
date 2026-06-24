"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import Modal from "@/components/Modal";

export default function AdminSubjects() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ name: "", code: "", class_id: "", teacher_id: "", total_marks: "", type: "theory" });

  const fetch = async () => {
    const { data: d } = await supabase.from("subjects").select("*, class_rooms(name), teachers(full_name)").order("name");
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ name: "", code: "", class_id: "", teacher_id: "", total_marks: "", type: "theory" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ name: item.name || "", code: item.code || "", class_id: item.class_id || "", teacher_id: item.teacher_id || "", total_marks: item.total_marks || "", type: item.type || "theory" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("subjects").update(form).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("subjects").insert(form); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("subjects").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "name", label: t("বিষয়", "Subject"), sortable: true },
    { key: "code", label: t("কোড", "Code") },
    { key: "class_rooms", label: t("ক্লাস", "Class"), render: (r) => r.class_rooms?.name || "-" },
    { key: "teachers", label: t("শিক্ষক", "Teacher"), render: (r) => r.teachers?.full_name || "-" },
    { key: "total_marks", label: t("মোট নম্বর", "Total Marks") },
    { key: "type", label: t("ধরন", "Type") },
  ];

  return (
    <div>
      <PageHeader title={t("বিষয় তালিকা", "Subject List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন বিষয়", "Add Subject")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["name", "code"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Subject" : "Add Subject"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input-field" placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <input className="input-field" placeholder="Class ID" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} />
          <input className="input-field" placeholder="Teacher ID" value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} />
          <input className="input-field" type="number" placeholder="Total Marks" value={form.total_marks} onChange={(e) => setForm({ ...form, total_marks: e.target.value })} />
          <select className="select-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="theory">Theory</option><option value="practical">Practical</option><option value="mcq">MCQ</option>
          </select>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
