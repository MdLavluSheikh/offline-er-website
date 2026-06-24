"use client";

import React from "react";

export default function StatCard({ label, value, icon: Icon, color, onClick }: {
  label: string; value: string | number; icon: React.ElementType; color: string; onClick?: () => void;
}) {
  return (
    <div className={`card flex items-center justify-between ${onClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`} onClick={onClick}>
      <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`${color} p-3 rounded-lg`}><Icon size={24} className="text-white" /></div>
    </div>
  );
}
