"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";

export default function AdminGallery() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", photo_count: "", date: new Date().toISOString().split("T")[0] });

  const fetch = async () => {
    const { data: d } = await supabase.from("gallery").select("*").order("date", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const handleSave = async () => {
    try {
      await supabase.from("gallery").insert({ ...form, photo_count: Number(form.photo_count) });
      toast.success("Added"); setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("gallery").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  const colors = ["from-purple-500 to-pink-500", "from-blue-500 to-teal-500", "from-orange-500 to-red-500", "from-green-500 to-emerald-500", "from-indigo-500 to-purple-500"];

  return (
    <div>
      <PageHeader title={t("গ্যালারি", "Gallery")} actions={<button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন", "Add")}</button>} />
      {loading ? <div className="card text-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto" /></div> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {data.map((g: any, i: number) => (
            <div key={g.id} className="card p-0 overflow-hidden group relative">
              <div className={`h-32 bg-gradient-to-br ${colors[i % colors.length]} flex items-center justify-center`}>
                <ImageIcon size={36} className="text-white/60" />
              </div>
              <div className="p-3">
                <h4 className="font-medium text-sm truncate">{g.title}</h4>
                <p className="text-xs text-gray-500">{g.photo_count || 0} {t("ছবি", "photos")} • {g.date ? new Date(g.date).toLocaleDateString() : ""}</p>
              </div>
              <button onClick={() => handleDelete(g.id)} className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14} /></button>
            </div>
          ))}
          {data.length === 0 && <div className="col-span-full card text-center py-12 text-gray-500">{t("কোনো তথ্য নেই", "No data")}</div>}
        </div>
      )}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Album">
        <div className="space-y-3">
          <input className="input-field" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input-field" type="number" placeholder="Photo Count" value={form.photo_count} onChange={(e) => setForm({ ...form, photo_count: e.target.value })} />
          <input className="input-field" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
