"use client";

import { Inbox } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function EmptyState({ message, icon: Icon = Inbox, action }: { message?: string; icon?: React.ElementType; action?: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="bg-gray-50 p-4 rounded-full mb-3"><Icon size={36} className="text-gray-300" /></div>
      <p className="text-gray-500 text-sm">{message || t("কোনো তথ্য নেই", "No data found")}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
