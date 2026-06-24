"use client";

import React, { useEffect, useState } from "react";
import { User, Mail, Phone, MapPin, Calendar, BookOpen } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/translations";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import PageHeader from "@/components/PageHeader";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function StudentProfile() {
  const { lang } = useLanguage();
  const { portalId } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!portalId) { setLoading(false); return; }
      try {
        const res = await studentAPI.profile(portalId);
        setProfile(res.data || {});
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setProfile({});
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [portalId]);

  if (loading) return <LoadingSpinner />;

  const p = profile || {};

  const infoSections = [
    {
      title: t("personalInfo", lang),
      items: [
        { icon: User, label: t("studentName", lang), value: p.name || p.full_name || "-" },
        { icon: Calendar, label: t("dateOfBirth", lang), value: p.date_of_birth || "-" },
        { icon: User, label: t("gender", lang), value: p.gender || "-" },
      ],
    },
    {
      title: t("academicInfo", lang),
      items: [
        { icon: BookOpen, label: t("studentCode", lang), value: p.student_code || portalId || "-" },
        { icon: BookOpen, label: t("studentClass", lang), value: p.class_name || "-" },
      ],
    },
    {
      title: t("contactInfo", lang),
      items: [
        { icon: Phone, label: t("phone", lang), value: p.phone || "-" },
        { icon: Mail, label: t("email", lang), value: p.email || "-" },
        { icon: MapPin, label: t("address", lang), value: p.address || "-" },
        { icon: User, label: t("guardianName", lang), value: p.guardian_name || "-" },
        { icon: Phone, label: t("guardianPhone", lang), value: p.guardian_phone || "-" },
      ],
    },
  ];

  return (
    <div>
      <PageHeader
        title={t("myProfile", lang)}
        breadcrumbs={[{ label: "dashboard" as any, href: "/student" }, { label: "profile" as any }]}
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {infoSections.map((section) => (
          <div key={section.title} className="card">
            <h3 className="text-base font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-100">{section.title}</h3>
            <div className="space-y-3">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <Icon size={16} className="text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className="text-sm font-medium text-gray-900 truncate">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
