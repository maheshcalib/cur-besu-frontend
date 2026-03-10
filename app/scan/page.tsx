"use client";

import QrScannerCard from "@/components/QrScannerCard";

export default function ScanPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-black">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-3 text-4xl font-bold text-black">Scan Certificate QR</h1>
        <p className="mb-8 text-black">
          Scan the certificate QR to open the blockchain verification page.
        </p>

        <QrScannerCard />
      </div>
    </main>
  );
}