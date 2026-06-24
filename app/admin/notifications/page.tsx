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

export default function AdminNotifications() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ title: "", message: "", type: "info", status: "active" });

  const fetch = async () => {
    const { data: d } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ title: "", message: "", type: "info", status: "active" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ title: item.title || "", message: item.message || "", type: item.type || "info", status: item.status || "active" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("notifications").update(form).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("notifications").insert(form); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("notifications").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "title", label: t("শিরোনাম", "Title"), sortable: true },
    { key: "message", label: t("বার্তা", "Message") },
    { key: "type", label: t("ধরন", "Type"), render: (r) => <StatusBadge status={r.type} /> },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("বিজ্ঞপ্তি তালিকা", "Notification List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন বিজ্ঞপ্তি", "Add Notification")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["title", "message"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Notification" : "Add Notification"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className="input-field" placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} />
          <select className="select-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="info">Info</option><option value="warning">Warning</option><option value="alert">Alert</option>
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
