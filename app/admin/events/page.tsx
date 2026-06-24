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

export default function AdminEvents() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ title: "", date: new Date().toISOString().split("T")[0], type: "academic", location: "", is_holiday: false });

  const fetch = async () => {
    const { data: d } = await supabase.from("events").select("*").order("date", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ title: "", date: new Date().toISOString().split("T")[0], type: "academic", location: "", is_holiday: false }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ title: item.title || "", date: item.date?.split("T")[0] || "", type: item.type || "academic", location: item.location || "", is_holiday: item.is_holiday || false }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("events").update(form).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("events").insert(form); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("events").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "title", label: t("শিরোনাম", "Title"), sortable: true },
    { key: "date", label: t("তারিখ", "Date"), render: (r) => new Date(r.date).toLocaleDateString() },
    { key: "type", label: t("ধরন", "Type") },
    { key: "location", label: t("স্থান", "Location") },
    { key: "is_holiday", label: t("ছুটি?", "Holiday?"), render: (r) => r.is_holiday ? <StatusBadge status="active" label={t("হ্যাঁ", "Yes")} /> : <StatusBadge status="inactive" label={t("না", "No")} /> },
  ];

  return (
    <div>
      <PageHeader title={t("ইভেন্ট তালিকা", "Event List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন ইভেন্ট", "Add Event")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["title", "type", "location"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Event" : "Add Event"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input-field" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <select className="select-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="academic">Academic</option><option value="sports">Sports</option><option value="cultural">Cultural</option><option value="meeting">Meeting</option>
          </select>
          <input className="input-field" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_holiday} onChange={(e) => setForm({ ...form, is_holiday: e.target.checked })} className="w-4 h-4 text-primary-600" /> Holiday</label>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
