"use client";

const colorMap: Record<string, string> = {
  active: "bg-green-100 text-green-700 border-green-200",
  inactive: "bg-yellow-100 text-yellow-700 border-yellow-200",
  paid: "bg-green-100 text-green-700 border-green-200",
  unpaid: "bg-red-100 text-red-700 border-red-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  resolved: "bg-green-100 text-green-700 border-green-200",
  open: "bg-red-100 text-red-700 border-red-200",
  published: "bg-green-100 text-green-700 border-green-200",
  draft: "bg-gray-100 text-gray-600 border-gray-200",
  present: "bg-green-100 text-green-700 border-green-200",
  absent: "bg-red-100 text-red-700 border-red-200",
  late: "bg-amber-100 text-amber-700 border-amber-200",
  available: "bg-green-100 text-green-700 border-green-200",
  issued: "bg-blue-100 text-blue-700 border-blue-200",
  damaged: "bg-red-100 text-red-700 border-red-200",
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-green-100 text-green-700 border-green-200",
};

export default function StatusBadge({ status, label }: { status?: string; label?: string }) {
  const key = (status || "").toLowerCase();
  const cls = colorMap[key] || "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${key === "active" || key === "paid" || key === "present" || key === "available" || key === "resolved" || key === "published" ? "bg-green-500" : key === "inactive" || key === "unpaid" || key === "absent" || key === "damaged" || key === "open" ? "bg-red-500" : "bg-amber-500"}`} />
      {label || status || "-"}
    </span>
  );
}
