"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import Modal from "@/components/Modal";

export default function AdminExpenses() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ category: "", amount: "", description: "", date: new Date().toISOString().split("T")[0], payment_method: "cash" });

  const fetch = async () => {
    const { data: d } = await supabase.from("expenses").select("*").order("date", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ category: "", amount: "", description: "", date: new Date().toISOString().split("T")[0], payment_method: "cash" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ category: item.category || "", amount: item.amount || "", description: item.description || "", date: item.date?.split("T")[0] || "", payment_method: item.payment_method || "cash" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (edit) { await supabase.from("expenses").update(payload).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("expenses").insert(payload); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("expenses").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "category", label: t("বিভাগ", "Category") },
    { key: "amount", label: t("পরিমাণ", "Amount"), render: (r) => `$${r.amount}` },
    { key: "description", label: t("বিবরণ", "Description") },
    { key: "date", label: t("তারিখ", "Date"), render: (r) => new Date(r.date).toLocaleDateString() },
    { key: "payment_method", label: t("পদ্ধতি", "Method") },
  ];

  return (
    <div>
      <PageHeader title={t("খরচ তালিকা", "Expense List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন খরচ", "Add Expense")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["category", "description"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Expense" : "Add Expense"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input className="input-field" type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <textarea className="input-field" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          <input className="input-field" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <select className="select-field" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
            <option value="cash">Cash</option><option value="bank">Bank</option><option value="mobile">Mobile</option>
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
