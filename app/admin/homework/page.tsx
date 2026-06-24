"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";

export default function AdminHomework() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", subject_id: "", class_id: "", teacher_id: "", due_date: "", description: "" });

  const fetch = async () => {
    const { data: d } = await supabase.from("homework").select("*, subjects(name), class_rooms(name), teachers(full_name)").order("created_at", { ascending: false });
    setData(d || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const handleSave = async () => {
    try {
      await supabase.from("homework").insert(form); toast.success("Added"); setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("homework").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  return (
    <div>
      <PageHeader title={t("হোমওয়ার্ক", "Homework")} actions={<button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন", "Add")}</button>} />
      {loading ? <div className="card text-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto" /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((h: any) => {
            const due = h.due_date ? new Date(h.due_date) : null;
            const now = new Date();
            const daysLeft = due ? Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;
            return (
              <div key={h.id} className="card relative">
                <button onClick={() => handleDelete(h.id)} className="absolute top-3 right-3 p-1 text-gray-300 hover:text-red-500"><Trash2 size={15} /></button>
                <h4 className="font-semibold mb-2">{h.title}</h4>
                <div className="text-xs text-gray-500 space-y-1">
                  <p>{t("বিষয়", "Subject")}: {h.subjects?.name || "-"}</p>
                  <p>{t("ক্লাস", "Class")}: {h.class_rooms?.name || "-"}</p>
                  <p>{t("শিক্ষক", "Teacher")}: {h.teachers?.full_name || "-"}</p>
                  <p>{t("শেষ তারিখ", "Due")}: {due?.toLocaleDateString() || "-"}</p>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1"><span>{t("অগ্রগতি", "Progress")}</span><span>{Math.max(0, Math.min(100, 100 - (daysLeft * 10)))}%</span></div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-primary-600 h-1.5 rounded-full" style={{ width: `${Math.max(0, Math.min(100, 100 - (daysLeft * 10)))}%` }} /></div>
                </div>
                {daysLeft < 0 && <p className="mt-2 text-xs text-red-600">{t("মেয়াদোত্তীর্ণ", "Overdue")}</p>}
              </div>
            );
          })}
          {data.length === 0 && <div className="col-span-full card text-center py-12 text-gray-500">{t("কোনো তথ্য নেই", "No data")}</div>}
        </div>
      )}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={t("নতুন হোমওয়ার্ক", "Add Homework")}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input-field" placeholder="Subject ID" value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })} />
          <input className="input-field" placeholder="Class ID" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} />
          <input className="input-field" placeholder="Teacher ID" value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} />
          <input className="input-field" type="date" placeholder="Due Date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          <textarea className="input-field" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
