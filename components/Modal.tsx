"use client";

import React from "react";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children, size = "max-w-lg" }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className={`bg-white rounded-2xl w-full ${size} p-6 space-y-4 max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
