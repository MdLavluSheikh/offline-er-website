"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Package, AlertTriangle, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import DataTable, { Column } from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import StatCard from "@/components/StatCard";
import Modal from "@/components/Modal";

export default function AdminInventory() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ item_name: "", category: "", quantity: "", min_stock: "", location: "", condition: "good" });

  const fetch = async () => {
    const { data: d } = await supabase.from("inventory").select("*").order("item_name");
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const lowStock = data.filter((i: any) => Number(i.quantity) <= Number(i.min_stock));
  const damaged = data.filter((i: any) => i.condition === "damaged");

  const openAdd = () => { setEdit(null); setForm({ item_name: "", category: "", quantity: "", min_stock: "", location: "", condition: "good" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ item_name: item.item_name || "", category: item.category || "", quantity: item.quantity || "", min_stock: item.min_stock || "", location: item.location || "", condition: item.condition || "good" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      const payload = { ...form, quantity: Number(form.quantity), min_stock: Number(form.min_stock) };
      if (edit) { await supabase.from("inventory").update(payload).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("inventory").insert(payload); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("inventory").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "item_name", label: t("আইটেম", "Item"), sortable: true },
    { key: "category", label: t("বিভাগ", "Category") },
    { key: "quantity", label: t("পরিমাণ", "Qty"), render: (r) => <span className={Number(r.quantity) <= Number(r.min_stock) ? "text-red-600 font-medium" : ""}>{r.quantity}</span> },
    { key: "min_stock", label: t("সর্বনিম্ন", "Min Stock") },
    { key: "location", label: t("অবস্থান", "Location") },
    { key: "condition", label: t("অবস্থা", "Condition"), render: (r) => <StatusBadge status={r.condition} /> },
  ];

  return (
    <div>
      <PageHeader title={t("ইনভেন্টরি", "Inventory")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন আইটেম", "Add Item")}</button>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
        <StatCard label={t("মোট আইটেম", "Total Items")} value={data.length} icon={Package} color="bg-blue-500" />
        <StatCard label={t("স্বল্প স্টক", "Low Stock")} value={lowStock.length} icon={AlertTriangle} color="bg-amber-500" />
        <StatCard label={t("ক্ষতিগ্রস্ত", "Damaged")} value={damaged.length} icon={XCircle} color="bg-red-500" />
      </div>
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["item_name", "category"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Item" : "Add Item"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Item Name" value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })} />
          <input className="input-field" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input className="input-field" type="number" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <input className="input-field" type="number" placeholder="Min Stock" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })} />
          <input className="input-field" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <select className="select-field" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
            <option value="good">Good</option><option value="damaged">Damaged</option><option value="repair">Under Repair</option>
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
