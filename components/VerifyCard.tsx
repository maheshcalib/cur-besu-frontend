"use client";

import { useState } from "react";
import { ethers } from "ethers";
import {
  SearchCheck,
  ShieldCheck,
  Hash,
  CheckCircle2,
  AlertTriangle,
  BadgeCheck,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "@/lib/contract";
import { sha256File } from "@/lib/hash";
import PdfPreview from "@/components/PdfPreview";

type Props = {
  defaultCertificateId?: string;
};

export default function VerifyCard({
  defaultCertificateId = "CUR-2026-0003",
}: Props) {
  const [certificateId, setCertificateId] = useState(defaultCertificateId);
  const [file, setFile] = useState<File | null>(null);
  const [uploadedHash, setUploadedHash] = useState("");
  const [onChainHash, setOnChainHash] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [revoked, setRevoked] = useState(false);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (!(window as any).ethereum) {
      toast.error("MetaMask not found");
      return;
    }

    if (!certificateId) {
      toast.warning("Certificate ID is required");
      return;
    }

    if (!file) {
      toast.warning("Please upload a PDF certificate");
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("Only PDF documents are allowed");
      return;
    }

    try {
      setLoading(true);
      setResult("");

      const computedHash = await sha256File(file);
      setUploadedHash(computedHash);

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        provider
      );

      const data = await contract.getCertificate(certificateId);

      const chainHash = data[0];
      const issuedAtRaw = data[1];
      const issuerAddress = data[2];
      const isRevoked = data[3];

      setOnChainHash(chainHash);
      setIssuer(issuerAddress);
      setIssuedAt(new Date(Number(issuedAtRaw) * 1000).toLocaleString());
      setRevoked(isRevoked);

      if (isRevoked) {
        setResult("Revoked");
        toast.warning("This certificate has been revoked");
        return;
      }

      if (computedHash.toLowerCase() === chainHash.toLowerCase()) {
        setResult("Valid");
        toast.success("PDF certificate is valid");
      } else {
        setResult("Invalid / Tampered");
        toast.error("PDF certificate is invalid or tampered");
      }
    } catch (error: any) {
      console.error(error);

      if (error?.reason?.includes("Certificate not found")) {
        setResult("Not Found");
        toast.error("Certificate not found");
      } else {
        setResult("Verification Failed");
        toast.error("Verification failed");
      }
    } finally {
      setLoading(false);
    }
  }

  const resultStyle =
    result === "Valid"
      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
      : result === "Invalid / Tampered"
      ? "border border-rose-200 bg-rose-50 text-rose-700"
      : result === "Revoked"
      ? "border border-amber-200 bg-amber-50 text-amber-700"
      : "border border-slate-200 bg-slate-100 text-slate-700";

  return (
    <div className="group rounded-[28px] border border-white/70 bg-white/65 p-6 shadow-xl shadow-slate-200/70 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-7">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <SearchCheck className="h-3.5 w-3.5" />
            Verification
          </div>

          <h2 className="mt-3 flex items-center gap-3 text-2xl font-bold text-slate-950 sm:text-3xl">
            <FileText className="h-7 w-7 text-slate-800" />
            Verify PDF Certificate
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Upload and preview the PDF certificate, then compare its fingerprint with the blockchain-registered hash.
          </p>
        </div>

        <div
          className={`hidden rounded-full px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
            result === "Valid"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
              : result
              ? "border border-slate-200 bg-slate-100 text-slate-600"
              : "border border-slate-200 bg-slate-100 text-slate-600"
          }`}
        >
          {result === "Valid" ? "Valid" : "Ready"}
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Certificate ID
          </label>
          <input
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            placeholder="CUR-2026-0003"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Upload PDF Certificate
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition file:mr-3 file:rounded-xl file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-slate-700 focus:border-slate-900"
          />
        </div>

        <PdfPreview file={file} title="PDF Verification Preview" />

        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Verify PDF Certificate"}
        </button>

        {result && (
          <div className={`rounded-2xl px-4 py-3 text-sm font-semibold ${resultStyle}`}>
            <div className="flex items-center gap-2">
              {result === "Valid" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              Verification Result: {result}
            </div>
          </div>
        )}

        {(uploadedHash || onChainHash || issuer || issuedAt) && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Hash className="h-4 w-4 text-indigo-500" />
                Uploaded PDF Hash
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {uploadedHash || "-"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Hash className="h-4 w-4 text-indigo-500" />
                Blockchain Hash
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {onChainHash || "-"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BadgeCheck className="h-4 w-4 text-slate-700" />
                Issuer Wallet
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {issuer || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">Issued At</p>
              <p className="mt-1 text-xs leading-6 text-slate-600">
                {issuedAt || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">Revoked</p>
              <p className="mt-1 text-xs leading-6 text-slate-600">
                {revoked ? "Yes" : "No"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}