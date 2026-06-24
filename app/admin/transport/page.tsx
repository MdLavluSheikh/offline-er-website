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

export default function AdminTransport() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [form, setForm] = useState({ vehicle_no: "", type: "bus", capacity: "", driver: "", route: "", status: "active" });

  const fetch = async () => {
    const { data: d } = await supabase.from("vehicles").select("*").order("vehicle_no");
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEdit(null); setForm({ vehicle_no: "", type: "bus", capacity: "", driver: "", route: "", status: "active" }); setShowModal(true); };
  const openEdit = (item: any) => { setEdit(item); setForm({ vehicle_no: item.vehicle_no || "", type: item.type || "bus", capacity: item.capacity || "", driver: item.driver || "", route: item.route || "", status: item.status || "active" }); setShowModal(true); };

  const handleSave = async () => {
    try {
      const payload = { ...form, capacity: Number(form.capacity) };
      if (edit) { await supabase.from("vehicles").update(payload).eq("id", edit.id); toast.success("Updated"); }
      else { await supabase.from("vehicles").insert(payload); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("vehicles").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const columns: Column<any>[] = [
    { key: "vehicle_no", label: t("গাড়ির নম্বর", "Vehicle No") },
    { key: "type", label: t("ধরন", "Type") },
    { key: "capacity", label: t("ধারণক্ষমতা", "Capacity") },
    { key: "driver", label: t("চালক", "Driver") },
    { key: "route", label: t("রুট", "Route") },
    { key: "status", label: t("স্ট্যাটাস", "Status"), render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title={t("পরিবহন", "Transport")} actions={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন গাড়ি", "Add Vehicle")}</button>} />
      <DataTable columns={columns} data={data} loading={loading} searchKeys={["vehicle_no", "driver", "route"]} actions={(r) => (
        <div className="flex gap-2"><button onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div>
      )} />
      <Modal open={showModal} onClose={() => setShowModal(false)} title={edit ? "Edit Vehicle" : "Add Vehicle"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Vehicle No" value={form.vehicle_no} onChange={(e) => setForm({ ...form, vehicle_no: e.target.value })} />
          <select className="select-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="bus">Bus</option><option value="van">Van</option><option value="car">Car</option>
          </select>
          <input className="input-field" type="number" placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          <input className="input-field" placeholder="Driver" value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })} />
          <input className="input-field" placeholder="Route" value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
