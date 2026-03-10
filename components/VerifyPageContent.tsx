"use client";

import { useSearchParams } from "next/navigation";
import VerifyCard from "@/components/VerifyCard";

export default function VerifyPageContent() {
  const searchParams = useSearchParams();
  const certificateId = searchParams.get("certificateId") || "";

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-black">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black">
            Certificate Verification
          </h1>
          <p className="mt-2 text-black">
            Upload the certificate document to verify its authenticity against the blockchain-registered fingerprint.
          </p>
        </div>

        <div className="rounded-3xl border bg-white p-6 shadow-sm">
          <VerifyCard defaultCertificateId={certificateId} />
        </div>
      </div>
    </main>
  );
}