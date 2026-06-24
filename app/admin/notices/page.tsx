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

export default function AdminNotices() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ title: "", type: "notice", publish_date: new Date().toISOString().split("T")[0], priority: "normal", status: "active" });

  const fetch = async () => {
    const { data: d } = await supabase.from("notices").select("*").order("publish_date", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ title: "", type: "notice", publish_date: new Date().toISOString().split("T")[0], priority: "normal", status: "active" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ title: item.title || "", type: item.type || "notice", publish_date: item.publish_date?.split("T")[0] || "", priority: item.priority || "normal", status: item.status || "active" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("notices").update(form).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("notices").insert(form); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("notices").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "title", label: t("শিরোনাম", "Title"), sortable: true },
    { key: "type", label: t("ধরন", "Type") },
    { key: "publish_date", label: t("তারিখ", "Date"), render: (r) => r.publish_date ? new Date(r.publish_date).toLocaleDateString() : "-" },
    { key: "priority", label: t("অগ্রাধিকার", "Priority"), render: (r) => <StatusBadge status={r.priority} /> },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("নোটিশ তালিকা", "Notice List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন নোটিশ", "Add Notice")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["title", "type"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Notice" : "Add Notice"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select className="select-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="notice">Notice</option><option value="circular">Circular</option><option value="holiday">Holiday</option>
          </select>
          <input className="input-field" type="date" value={form.publish_date} onChange={(e) => setForm({ ...form, publish_date: e.target.value })} />
          <select className="select-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option>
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
