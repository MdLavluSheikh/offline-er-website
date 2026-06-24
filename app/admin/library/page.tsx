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

export default function AdminLibrary() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ title: "", author: "", isbn: "", category: "", total_qty: "", available_qty: "" });

  const fetch = async () => {
    const { data: d } = await supabase.from("books").select("*").order("title");
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ title: "", author: "", isbn: "", category: "", total_qty: "", available_qty: "" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ title: item.title || "", author: item.author || "", isbn: item.isbn || "", category: item.category || "", total_qty: item.total_qty || "", available_qty: item.available_qty || "" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      const payload = { ...form, total_qty: Number(form.total_qty), available_qty: Number(form.available_qty) };
      if (edit) { await supabase.from("books").update(payload).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("books").insert(payload); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("books").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "title", label: t("শিরোনাম", "Title"), sortable: true },
    { key: "author", label: t("লেখক", "Author") },
    { key: "isbn", label: "ISBN" },
    { key: "category", label: t("বিভাগ", "Category") },
    { key: "total_qty", label: t("মোট", "Total") },
    { key: "available_qty", label: t("পাওয়া যায়", "Available"), render: (r) => <StatusBadge status={Number(r.available_qty) > 0 ? "available" : "issued"} label={String(r.available_qty)} /> },
  ];

  return (
    <div>
      <PageHeader title={t("লাইব্রেরি", "Library")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন বই", "Add Book")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["title", "author", "isbn"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Book" : "Add Book"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input-field" placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          <input className="input-field" placeholder="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
          <input className="input-field" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input className="input-field" type="number" placeholder="Total Qty" value={form.total_qty} onChange={(e) => setForm({ ...form, total_qty: e.target.value })} />
          <input className="input-field" type="number" placeholder="Available Qty" value={form.available_qty} onChange={(e) => setForm({ ...form, available_qty: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
