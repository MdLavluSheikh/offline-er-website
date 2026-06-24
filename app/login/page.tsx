"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, School } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { AxiosError } from "axios";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { lang, toggle, t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) { setError(t("ইউজারনেম ও পাসওয়ার্ড দিন", "Enter username & password")); return; }
    setLoading(true);
    try {
      const { role, needsPortalSetup } = await login(username, password);
      if (role === "school_admin") router.replace("/admin");
      else if (role === "teacher") router.replace(needsPortalSetup ? "/teacher?setup=1" : "/teacher");
      else if (role === "parent") router.replace(needsPortalSetup ? "/parent?setup=1" : "/parent");
      else router.replace(needsPortalSetup ? "/student?setup=1" : "/student");
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 401)
        setError(t("ভুল ইউজারনেম বা পাসওয়ার্ড", "Invalid credentials"));
      else setError(t("লগইন ব্যর্থ", "Login failed"));
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <button onClick={toggle} className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg">{t("English", "বাংলা")}</button>
      </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur rounded-2xl mb-4"><School size={36} className="text-white" /></div>
          <h1 className="text-2xl font-bold text-white">{t("স্কুল ম্যানেজমেন্ট সিস্টেম", "School Management System")}</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold mb-1">{t("সাইন ইন করুন", "Sign In")}</h2>
          <p className="text-sm text-gray-500 mb-6">{t("আপনার অ্যাকাউন্টে লগইন করুন", "Login to your account")}</p>
          {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("ইউজারনেম", "Username")}</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="input-field" placeholder={t("ইউজারনেম", "Username")} autoComplete="username" disabled={loading} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("পাসওয়ার্ড", "Password")}</label>
              <div className="relative">
                <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pr-10" placeholder={t("পাসওয়ার্ড", "Password")} autoComplete="current-password" disabled={loading} />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {loading && <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {loading ? t("লোড হচ্ছে...", "Loading...") : t("সাইন ইন", "Sign In")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
