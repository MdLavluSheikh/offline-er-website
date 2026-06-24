"use client";

import React, { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import LoadingSpinner from "./LoadingSpinner";
import EmptyState from "./EmptyState";
import { useLanguage } from "@/contexts/LanguageContext";

export interface Column<T> {
  key: string; label: string; sortable?: boolean; render?: (item: T) => React.ReactNode; className?: string;
}

export default function DataTable<T extends Record<string, any>>({
  columns, data, loading, searchable = true, searchKeys, pageSize = 10,
  onRowClick, emptyMessage, emptyIcon, actions,
}: {
  columns: Column<T>[]; data: T[]; loading?: boolean; searchable?: boolean;
  searchKeys?: string[]; pageSize?: number; onRowClick?: (item: T) => void;
  emptyMessage?: string; emptyIcon?: React.ElementType; actions?: (item: T) => React.ReactNode;
}) {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    const keys = searchKeys || columns.map((c) => c.key);
    return data.filter((item) => keys.some((k) => String(item[k] ?? "").toLowerCase().includes(q)));
  }, [data, search, searchKeys, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = String(a[sortKey] ?? ""), bVal = String(b[sortKey] ?? "");
      const cmp = aVal.localeCompare(bVal, undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  if (loading) return <LoadingSpinner />;
  if (data.length === 0) return <EmptyState message={emptyMessage} icon={emptyIcon} />;
  if (sorted.length === 0 && search) return <EmptyState message={t("কোনো ফলাফল পাওয়া যায়নি", "No results found")} />;

  return (
    <div className="card p-0 overflow-hidden">
      {searchable && (
        <div className="p-3 border-b border-gray-100">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder={t("অনুসন্ধান...", "Search...")} className="input-field pl-9 py-2 text-sm" />
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-y border-gray-100">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${col.sortable !== false ? "cursor-pointer hover:text-gray-700 select-none" : ""} ${col.className || ""}`}
                  onClick={() => col.sortable !== false && handleSort(col.key)}>
                  <div className="flex items-center gap-1">{col.label}{sortKey === col.key && (sortDir === "asc" ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}</div>
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("ক্রিয়া", "Actions")}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paged.map((item, i) => (
              <tr key={item.id || i} onClick={() => onRowClick?.(item)}
                className={`${i % 2 === 0 ? "bg-white" : "bg-gray-50/50"} hover:bg-primary-50/50 transition-colors ${onRowClick ? "cursor-pointer" : ""}`}>
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 text-sm ${col.className || ""}`}>
                    {col.render ? col.render(item) : (item[col.key] ?? "-")}
                  </td>
                ))}
                {actions && <td className="px-4 py-3 text-sm">{actions(item)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>{t("দেখাচ্ছে", "Showing")} {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, sorted.length)} {t("এর", "of")} {sorted.length}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={18} /></button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pn = i + 1;
              if (totalPages > 5) {
                if (page <= 3) pn = i + 1;
                else if (page >= totalPages - 2) pn = totalPages - 4 + i;
                else pn = page - 2 + i;
              }
              return <button key={pn} onClick={() => setPage(pn)} className={`w-8 h-8 rounded text-sm font-medium ${page === pn ? "bg-primary-600 text-white" : "hover:bg-gray-100"}`}>{pn}</button>;
            })}
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={18} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
