"use client";

import { Suspense } from "react";
import CertificateDetailsContent from "@/components/CertificateDetailsContent";

export default function CertificatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-violet-100 px-6 py-10 text-black">
          <div className="mx-auto max-w-6xl rounded-3xl border border-white/40 bg-white/40 p-10 shadow-xl backdrop-blur-2xl">
            Loading certificate details...
          </div>
        </div>
      }
    >
      <CertificateDetailsContent />
    </Suspense>
  );
}