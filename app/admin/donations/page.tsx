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

export default function AdminDonations() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ donor_name: "", amount: "", purpose: "", status: "active" });

  const fetch = async () => {
    const { data: d } = await supabase.from("donations").select("*").order("created_at", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ donor_name: "", amount: "", purpose: "", status: "active" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ donor_name: item.donor_name || "", amount: item.amount || "", purpose: item.purpose || "", status: item.status || "active" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      if (edit) { await supabase.from("donations").update(form).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("donations").insert(form); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("donations").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "donor_name", label: t("দাতার নাম", "Donor Name"), sortable: true },
    { key: "amount", label: t("পরিমাণ", "Amount"), render: (r) => `$${r.amount}` },
    { key: "purpose", label: t("উদ্দেশ্য", "Purpose") },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("দান তালিকা", "Donation List")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন দান", "Add Donation")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["donor_name", "purpose"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Donation" : "Add Donation"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Donor Name" value={form.donor_name} onChange={(e) => setForm({ ...form, donor_name: e.target.value })} />
          <input className="input-field" type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input className="input-field" placeholder="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
