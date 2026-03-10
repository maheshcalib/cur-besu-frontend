"use client";

import { QRCodeCanvas } from "qrcode.react";

type Props = {
  certificateId: string;
};

export default function QrSection({ certificateId }: Props) {
  const verifyUrl = `http://localhost:3000/verify?certificateId=${encodeURIComponent(certificateId)}`;

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="mb-3 text-xl font-semibold text-black">QR Verification</h2>
      <p className="mb-4 text-sm text-black">
        Scan this QR code to open the verification page for this certificate.
      </p>

      <div className="flex flex-col items-center gap-4">
        <QRCodeCanvas value={verifyUrl} size={180} />
        <p className="break-all text-center text-xs text-black">{verifyUrl}</p>
      </div>
    </div>
  );
}