"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function AdminSettings() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ school_name: "", address: "", phone: "", email: "", website: "", academic_year: "" });

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("settings").select("*").limit(1).single();
      if (data) setForm({ school_name: data.school_name || "", address: data.address || "", phone: data.phone || "", email: data.email || "", website: data.website || "", academic_year: data.academic_year || "" });
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: existing } = await supabase.from("settings").select("id").limit(1);
      if (existing?.length) { await supabase.from("settings").update(form).eq("id", existing[0].id); }
      else { await supabase.from("settings").insert(form); }
      toast.success("Saved");
    } catch (err: any) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader title={t("সেটিংস", "Settings")} actions={<button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2"><Save size={18} />{saving ? t("সংরক্ষণ হচ্ছে...", "Saving...") : t("সংরক্ষণ", "Save")}</button>} />
      <div className="card max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("স্কুলের নাম", "School Name")}</label>
            <input className="input-field" value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("শিক্ষাবর্ষ", "Academic Year")}</label>
            <input className="input-field" value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("ইমেইল", "Email")}</label>
            <input className="input-field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("ফোন", "Phone")}</label>
            <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("ঠিকানা", "Address")}</label>
            <textarea className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("ওয়েবসাইট", "Website")}</label>
            <input className="input-field" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
        </div>
      </div>
    </div>
  );
}
