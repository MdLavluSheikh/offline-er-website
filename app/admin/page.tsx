"use client";

import React, { useEffect, useState } from "react";
import { Users, GraduationCap, School, ClipboardList } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [counts, setCounts] = useState({ students: 0, teachers: 0, classes: 0, exams: 0 });
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase.from("teachers").select("*", { count: "exact", head: true }),
      supabase.from("class_rooms").select("*", { count: "exact", head: true }),
      supabase.from("exams").select("*", { count: "exact", head: true }),
      supabase.from("notices").select("*").order("created_at", { ascending: false }).limit(5),
    ]).then(([s, t, c, e, n]) => {
      setCounts({ students: s.count || 0, teachers: t.count || 0, classes: c.count || 0, exams: e.count || 0 });
      setNotices(n.data || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = [
    { label: t("মোট শিক্ষার্থী", "Total Students"), value: counts.students, icon: Users, color: "bg-blue-500", link: "/admin/students" },
    { label: t("মোট শিক্ষক", "Total Teachers"), value: counts.teachers, icon: GraduationCap, color: "bg-green-500", link: "/admin/teachers" },
    { label: t("মোট ক্লাস", "Total Classes"), value: counts.classes, icon: School, color: "bg-purple-500", link: "/admin/classes" },
    { label: t("মোট পরীক্ষা", "Total Exams"), value: counts.exams, icon: ClipboardList, color: "bg-orange-500", link: "/admin/exams" },
  ];

  return (
    <div>
      <PageHeader title={t("অ্যাডমিন ড্যাশবোর্ড", "Admin Dashboard")} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((s) => <Link key={s.label} href={s.link}><StatCard {...s} /></Link>)}
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">{t("সাম্প্রতিক নোটিশ", "Recent Notices")}</h3>
        {notices.length === 0 ? (
          <p className="text-sm text-gray-500">{t("কোনো নোটিশ নেই", "No notices")}</p>
        ) : (
          <div className="space-y-3">
            {notices.map((n: any) => (
              <div key={n.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div><p className="text-sm font-medium">{n.title}</p><p className="text-xs text-gray-500">{new Date(n.publish_date || n.created_at).toLocaleDateString()}</p></div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${n.priority === "high" ? "bg-red-100 text-red-700" : n.priority === "medium" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>{n.priority || "normal"}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
