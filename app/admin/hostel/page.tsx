"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";

export default function AdminHostel() {
  const { t } = useLanguage();
  const [hostels, setHostels] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRoom, setEditRoom] = useState<any>(null);
  const [roomForm, setRoomForm] = useState({ hostel_id: "", room_no: "", capacity: "", occupants: "" });

  const fetch = async () => {
    const [h, r] = await Promise.all([
      supabase.from("hostels").select("*"),
      supabase.from("hostel_rooms").select("*, hostels(name)"),
    ]);
    setHostels(h.data || []); setRooms(r.data || []); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openRoomModal = (item?: any) => {
    if (item) { setEditRoom(item); setRoomForm({ hostel_id: item.hostel_id || "", room_no: item.room_no || "", capacity: item.capacity || "", occupants: item.occupants || "" }); }
    else { setEditRoom(null); setRoomForm({ hostel_id: "", room_no: "", capacity: "", occupants: "" }); }
    setShowModal(true);
  };

  const handleSaveRoom = async () => {
    try {
      const payload = { ...roomForm, capacity: Number(roomForm.capacity), occupants: Number(roomForm.occupants) };
      if (editRoom) { await supabase.from("hostel_rooms").update(payload).eq("id", editRoom.id); toast.success("Updated"); }
      else { await supabase.from("hostel_rooms").insert(payload); toast.success("Added"); }
      setShowModal(false); fetch();
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDeleteRoom = async (id: number) => {
    if (!confirm("Sure?")) return;
    await supabase.from("hostel_rooms").delete().eq("id", id); toast.success("Deleted"); fetch();
  };

  return (
    <div>
      <PageHeader title={t("হোস্টেল", "Hostel")} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {hostels.map((h: any) => {
          const pct = h.capacity ? Math.round((h.occupied || 0) / h.capacity * 100) : 0;
          return (
            <div key={h.id} className="card">
              <h3 className="font-semibold">{h.name}</h3>
              <div className="text-xs text-gray-500 mt-2 space-y-1">
                <p>{t("ধারণক্ষমতা", "Capacity")}: {h.capacity}</p>
                <p>{t("অধিকৃত", "Occupied")}: {h.occupied || 0}</p>
                <p>{t("ওয়ার্ডেন", "Warden")}: {h.warden || "-"}</p>
                <p>{t("অবস্থান", "Location")}: {h.location || "-"}</p>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1"><span>{t("অধিকৃত", "Occupied")}</span><span>{pct}%</span></div>
                <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-primary-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} /></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{t("রুম বরাদ্দ", "Room Allocation")}</h3>
          <button onClick={() => openRoomModal()} className="btn-primary flex items-center gap-2"><Plus size={18} />{t("নতুন রুম", "Add Room")}</button>
        </div>
        {loading ? <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto" /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-gray-50 border-y border-gray-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("রুম নং", "Room No")}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("হোস্টেল", "Hostel")}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("ধারণক্ষমতা", "Capacity")}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("অধিকৃত", "Occupants")}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("স্ট্যাটাস", "Status")}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t("ক্রিয়া", "Actions")}</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {rooms.map((r: any) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{r.room_no}</td>
                    <td className="px-4 py-3 text-sm">{r.hostels?.name || "-"}</td>
                    <td className="px-4 py-3 text-sm">{r.capacity}</td>
                    <td className="px-4 py-3 text-sm">{r.occupants || 0}</td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={Number(r.occupants) >= Number(r.capacity) ? "inactive" : "active"} label={Number(r.occupants) >= Number(r.capacity) ? t("পূর্ণ", "Full") : t("খালি", "Available")} /></td>
                    <td className="px-4 py-3 text-sm"><div className="flex gap-2"><button onClick={() => openRoomModal(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button><button onClick={() => handleDeleteRoom(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editRoom ? "Edit Room" : "Add Room"}>
        <div className="space-y-3">
          <input className="input-field" placeholder="Hostel ID" value={roomForm.hostel_id} onChange={(e) => setRoomForm({ ...roomForm, hostel_id: e.target.value })} />
          <input className="input-field" placeholder="Room No" value={roomForm.room_no} onChange={(e) => setRoomForm({ ...roomForm, room_no: e.target.value })} />
          <input className="input-field" type="number" placeholder="Capacity" value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} />
          <input className="input-field" type="number" placeholder="Occupants" value={roomForm.occupants} onChange={(e) => setRoomForm({ ...roomForm, occupants: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSaveRoom} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
