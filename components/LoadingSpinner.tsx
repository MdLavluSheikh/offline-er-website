"use client";

export default function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative w-10 h-10">
        <div className="w-10 h-10 rounded-full border-4 border-primary-100" />
        <div className="absolute top-0 left-0 w-10 h-10 rounded-full border-4 border-primary-600 border-t-transparent animate-spin" />
      </div>
      {message && <p className="mt-3 text-sm text-gray-500">{message}</p>}
    </div>
  );
}
