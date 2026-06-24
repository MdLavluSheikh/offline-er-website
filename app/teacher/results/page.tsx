"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Save } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { teacherAPI, adminAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import LoadingSpinner from "@/components/LoadingSpinner";

interface ClassItem { id: number; name: string }
interface Subject { id: number; name: string }
interface Student { id: number; name: string; student_code: string }

export default function TeacherResults() {
  const { lang } = useLanguage();
  const { portalId } = useAuth();

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      if (!portalId) { setLoading(false); return; }
      try {
        const [classesRes, subjectsRes] = await Promise.all([
          teacherAPI.myClasses(portalId),
          teacherAPI.mySubjects(portalId),
        ]);
        setClasses(Array.isArray(classesRes.data) ? classesRes.data : classesRes.data.data || []);
        setSubjects(Array.isArray(subjectsRes.data) ? subjectsRes.data : subjectsRes.data.data || []);
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [portalId]);

  const loadStudents = useCallback(async (classId: string) => {
    if (!classId) return;
    try {
      const res = await teacherAPI.students(classId);
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setStudents(data);
      const initialMarks: Record<number, string> = {};
      data.forEach((s: Student) => { initialMarks[s.id] = ""; });
      setMarks(initialMarks);
    } catch (err) {
      console.error("Failed to load students:", err);
    }
  }, []);

  useEffect(() => { if (selectedClass) loadStudents(selectedClass); }, [selectedClass, loadStudents]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const entries = Object.entries(marks)
        .filter(([, m]) => m !== "")
        .map(([studentId, mark]) => ({
          student_id: Number(studentId),
          subject_id: Number(selectedSubject),
          marks: Number(mark),
          class_id: Number(selectedClass),
        }));
      for (const entry of entries) {
        await adminAPI.results.enter(entry);
      }
      alert("Results saved successfully!");
    } catch (err) {
      console.error("Failed to save results:", err);
      alert("Failed to save results");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title={t("enterResults", lang)}
        breadcrumbs={[{ label: "dashboard" as any, href: "/teacher" }, { label: "results" as any }]}
      />

      {!portalId ? (
        <div className="card text-center py-12 text-gray-500">{t("noData", lang)}</div>
      ) : (
        <>
          <div className="card mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t("selectClass", lang)}</label>
                <select className="select-field" value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setSelectedSubject(""); }}>
                  <option value="">{t("selectClass", lang)}</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t("selectSubject", lang)}</label>
                <select className="select-field" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                  <option value="">{t("selectSubject", lang)}</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          {selectedClass && selectedSubject && students.length > 0 && (
            <div className="card">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-y border-gray-100">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("studentCode", lang)}</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("studentName", lang)}</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("obtainedMarks", lang)}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {students.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{student.student_code}</td>
                        <td className="px-4 py-3 text-sm font-medium">{student.name}</td>
                        <td className="px-4 py-3">
                          <input type="number" className="input-field w-24" value={marks[student.id] || ""}
                            onChange={(e) => setMarks({ ...marks, [student.id]: e.target.value })} placeholder="Marks" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex justify-end">
                <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                  <Save size={18} />{saving ? t("loading", lang) : t("save", lang)}
                </button>
              </div>
            </div>
          )}

          {selectedClass && selectedSubject && students.length === 0 && (
            <div className="card text-center py-12 text-gray-500">{t("noData", lang)}</div>
          )}
        </>
      )}
    </div>
  );
}
