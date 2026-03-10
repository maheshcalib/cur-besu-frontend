"use client";

import { forwardRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { ShieldCheck, BadgeCheck, CalendarDays, QrCode } from "lucide-react";

type Props = {
  certificateId: string;
  issuer: string;
  fileName: string;
  issuedAt: string;
  verifyUrl: string;
};

const GeneratedCertificatePreview = forwardRef<HTMLDivElement, Props>(
  ({ certificateId, issuer, fileName, issuedAt, verifyUrl }, ref) => {
    
    return (
      <div
        ref={ref}
        className="mx-auto w-full max-w-4xl rounded-[28px] border border-slate-200 bg-white p-8 text-slate-900 shadow-xl"
      >
        <div className="flex items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Chamber Certificate
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              Single Registration Certificate
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Blockchain-backed certificate generated for verification and tamper detection.
            </p>
          </div>

          <div className="rounded-3xl bg-slate-900 px-5 py-4 text-white shadow-md">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-300">
              Certificate ID
            </p>
            <p className="mt-2 text-lg font-semibold">{certificateId}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <BadgeCheck className="h-4 w-4" />
              Certificate ID
            </p>
            <p className="mt-2 text-lg font-semibold">{certificateId}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <CalendarDays className="h-4 w-4" />
              Issued At
            </p>
            <p className="mt-2 text-lg font-semibold">{issuedAt}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">Issuer Wallet</p>
            <p className="mt-2 break-all text-sm font-semibold">{issuer}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">Source Document</p>
            <p className="mt-2 text-sm font-semibold">{fileName}</p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white p-6">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_220px]">
            <div>
              <p className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <QrCode className="h-5 w-5 text-indigo-600" />
                Verification QR
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Scan this QR code to open the certificate verification page and validate
                the registered blockchain fingerprint.
              </p>

              <p className="mt-4 break-all text-xs text-indigo-700">{verifyUrl}</p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <QRCodeCanvas value={verifyUrl} size={180} />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

GeneratedCertificatePreview.displayName = "GeneratedCertificatePreview";

export default GeneratedCertificatePreview;