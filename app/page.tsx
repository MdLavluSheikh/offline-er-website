"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const role = localStorage.getItem("role");
    const token = localStorage.getItem("access_token");
    if (!token) router.replace("/login");
    else if (role === "school_admin") router.replace("/admin");
    else if (role === "teacher") router.replace("/teacher");
    else if (role === "parent") router.replace("/parent");
    else router.replace("/student");
  }, [router]);
  return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>;
}
