"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function AdminAttendance() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("class_rooms").select("*").order("name").then(({ data }) => setClasses(data || []));
  }, []);

  const loadStudents = async () => {
    if (!selectedClass) return;
    setLoading(true);
    const { data } = await supabase.from("students").select("*").eq("class_id", selectedClass).order("full_name");
    const studentsList = data || [];
    setStudents(studentsList);

    const { data: existing } = await supabase.from("attendance").select("*").eq("class_id", selectedClass).eq("date", date);
    const map: Record<number, string> = {};
    if (existing) existing.forEach((a: any) => { map[a.student_id] = a.status; });
    studentsList.forEach((s: any) => { if (!map[s.id]) map[s.id] = "present"; });
    setAttendance(map);
    setLoading(false);
  };

  useEffect(() => { if (selectedClass && date) loadStudents(); }, [selectedClass, date]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await supabase.from("attendance").delete().eq("class_id", selectedClass).eq("date", date);
      const rows = Object.entries(attendance).map(([studentId, status]) => ({
        student_id: Number(studentId), class_id: Number(selectedClass), date, status,
      }));
      const { error } = await supabase.from("attendance").insert(rows);
      if (error) throw error;
      toast.success(t("সংরক্ষিত", "Saved"));
    } catch (err: any) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title={t("উপস্থিতি", "Attendance")} />
      <div className="card mb-6">
        <div className="flex flex-wrap gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">{t("ক্লাস", "Class")}</label>
            <select className="select-field" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              <option value="">{t("নির্বাচন", "Select")}</option>
              {classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">{t("তারিখ", "Date")}</label>
            <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : students.length > 0 && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-y border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("শিক্ষার্থী", "Student")}</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">{t("উপস্থিত", "Present")}</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">{t("অনুপস্থিত", "Absent")}</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">{t("দেরিতে", "Late")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map((s: any) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{s.full_name}</td>
                    {["present", "absent", "late"].map((st) => (
                      <td key={st} className="px-4 py-3 text-center">
                        <input type="radio" name={`att_${s.id}`} checked={attendance[s.id] === st}
                          onChange={() => setAttendance({ ...attendance, [s.id]: st })}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end">
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              <Save size={18} />{saving ? t("সংরক্ষণ...", "Saving...") : t("সংরক্ষণ", "Save Attendance")}
            </button>
          </div>
        </div>
      )}
      {!loading && selectedClass && students.length === 0 && (
        <div className="card text-center py-12 text-gray-500">{t("কোনো শিক্ষার্থী নেই", "No students")}</div>
      )}
    </div>
  );
}
