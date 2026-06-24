"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, GraduationCap, School, BookOpen, ClipboardList, CalendarCheck,
  DollarSign, FileSpreadsheet, UserCircle, LogOut, Menu, X, ChevronDown, Receipt,
  Megaphone, Calendar, BookOpenCheck, Image, Library, Bus, Building2, Package,
  BarChart3, MessageSquare, HeartHandshake, FileText, Bell, Settings, UserCheck, Notebook,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem { label: [string, string]; href: string; icon: React.ElementType; children?: NavItem[]; }

const navConfig: Record<string, NavItem[]> = {
  admin: [
    { label: ["ড্যাশবোর্ড", "Dashboard"], href: "/admin", icon: LayoutDashboard },
    { label: ["শিক্ষার্থী", "Students"], href: "/admin/students", icon: Users },
    { label: ["শিক্ষক", "Teachers"], href: "/admin/teachers", icon: GraduationCap },
    { label: ["ক্লাস", "Classes"], href: "/admin/classes", icon: School },
    { label: ["বিষয়", "Subjects"], href: "/admin/subjects", icon: BookOpen },
    { label: ["পরীক্ষা", "Exams"], href: "/admin/exams", icon: ClipboardList },
    { label: ["উপস্থিতি", "Attendance"], href: "/admin/attendance", icon: CalendarCheck },
    { label: ["ফি", "Fees"], href: "/admin/fees", icon: DollarSign },
    { label: ["খরচ", "Expenses"], href: "/admin/expenses", icon: Receipt },
    { label: ["নোটিশ", "Notices"], href: "/admin/notices", icon: Megaphone },
    { label: ["ইভেন্ট", "Events"], href: "/admin/events", icon: Calendar },
    { label: ["হোমওয়ার্ক", "Homework"], href: "/admin/homework", icon: BookOpenCheck },
    { label: ["গ্যালারি", "Gallery"], href: "/admin/gallery", icon: Image },
    { label: ["লাইব্রেরি", "Library"], href: "/admin/library", icon: Library },
    { label: ["পরিবহন", "Transport"], href: "/admin/transport", icon: Bus },
    { label: ["হোস্টেল", "Hostel"], href: "/admin/hostel", icon: Building2 },
    { label: ["ইনভেন্টরি", "Inventory"], href: "/admin/inventory", icon: Package },
    { label: ["রিপোর্ট", "Reports"], href: "/admin/reports", icon: BarChart3 },
    { label: ["অভিযোগ", "Complaints"], href: "/admin/complaints", icon: MessageSquare },
    { label: ["দান", "Donations"], href: "/admin/donations", icon: HeartHandshake },
    { label: ["ডকুমেন্ট", "Documents"], href: "/admin/documents", icon: FileText },
    { label: ["নোটিফিকেশন", "Notifications"], href: "/admin/notifications", icon: Bell },
    { label: ["সেটিংস", "Settings"], href: "/admin/settings", icon: Settings },
  ],
  teacher: [
    { label: ["ড্যাশবোর্ড", "Dashboard"], href: "/teacher", icon: LayoutDashboard },
    { label: ["আমার ক্লাস", "My Classes"], href: "/teacher/classes", icon: School },
    { label: ["বিষয়", "Subjects"], href: "/teacher/subjects", icon: BookOpen },
    { label: ["ফলাফল", "Results"], href: "/teacher/results", icon: FileSpreadsheet },
  ],
  parent: [
    { label: ["ড্যাশবোর্ড", "Dashboard"], href: "/parent", icon: LayoutDashboard },
    { label: ["ফলাফল", "Results"], href: "/parent/results", icon: FileSpreadsheet },
    { label: ["উপস্থিতি", "Attendance"], href: "/parent/attendance", icon: CalendarCheck },
    { label: ["ফি", "Fees"], href: "/parent/fees", icon: DollarSign },
  ],
  student: [
    { label: ["ড্যাশবোর্ড", "Dashboard"], href: "/student", icon: LayoutDashboard },
    { label: ["প্রোফাইল", "Profile"], href: "/student/profile", icon: UserCircle },
    { label: ["ফলাফল", "Results"], href: "/student/results", icon: FileSpreadsheet },
    { label: ["উপস্থিতি", "Attendance"], href: "/student/attendance", icon: CalendarCheck },
    { label: ["ফি", "Fees"], href: "/student/fees", icon: DollarSign },
  ],
};

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const { lang, t } = useLanguage();
  const { logout, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const items = navConfig[role] || [];

  const isActive = (href: string) => {
    if (href === `/${role}`) return pathname === `/${role}`;
    return pathname.startsWith(href);
  };

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-primary-600 text-white rounded-lg shadow-lg">
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      {isOpen && <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setIsOpen(false)} />}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-sidebar-bg text-white overflow-y-auto transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-4 border-b border-primary-700/50">
          <Link href={`/${role}`} className="flex items-center gap-2">
            <div className="bg-primary-600 p-2 rounded-lg"><School size={22} /></div>
            <span className="text-base font-bold">{t("স্কুল ম্যানেজমেন্ট", "School Mgmt")}</span>
          </Link>
        </div>
        {user && (
          <div className="px-4 py-2 border-b border-primary-700/50 flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-xs font-bold">{user.username?.charAt(0).toUpperCase()}</div>
            <span className="text-sm truncate">{user.full_name || user.username}</span>
          </div>
        )}
        <nav className="p-2 space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  active ? "bg-primary-600 text-white font-medium" : "text-primary-200 hover:bg-sidebar-hover hover:text-white"
                }`}>
                <Icon size={17} /><span>{t(item.label[0], item.label[1])}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-2 border-t border-primary-700/50 mt-2">
          <button onClick={logout} className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-primary-200 hover:bg-red-600/20 hover:text-red-300 transition-colors">
            <LogOut size={17} /><span>{t("লগআউট", "Logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
