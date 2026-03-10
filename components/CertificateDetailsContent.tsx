"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ethers } from "ethers";
import {
  BadgeCheck,
  ShieldCheck,
  FileBadge2,
  CalendarDays,
  Wallet,
  Hash,
  Link2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Download,
} from "lucide-react";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "@/lib/contract";

function shortHash(value: string) {
  if (!value) return "-";
  return `${value.slice(0, 14)}...${value.slice(-12)}`;
}

function shortAddress(value: string) {
  if (!value) return "-";
  return `${value.slice(0, 8)}...${value.slice(-6)}`;
}

export default function CertificateDetailsContent() {
  const searchParams = useSearchParams();
  const certificateId = searchParams.get("certificateId") || "";

  const [loading, setLoading] = useState(true);
  const [onChainHash, setOnChainHash] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [revoked, setRevoked] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    async function loadCertificate() {
      if (!(window as any).ethereum || !certificateId) {
        setStatus("Certificate Not Found");
        setLoading(false);
        return;
      }

      try {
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
        setStatus(isRevoked ? "Revoked" : "Verified on Blockchain");
      } catch (error) {
        console.error(error);
        setStatus("Certificate Not Found");
      } finally {
        setLoading(false);
      }
    }

    loadCertificate();
  }, [certificateId]);

  function handleDownloadCertificate() {
    window.print();
  }

  const statusPill = revoked
    ? "bg-amber-100 text-amber-700"
    : status === "Verified on Blockchain"
    ? "bg-emerald-100 text-emerald-700"
    : "bg-slate-200 text-slate-700";

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-violet-100 px-4 py-6 text-black sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/40 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-xl">
              <ShieldCheck className="h-4 w-4" />
              Blockchain Certificate Details
            </div>

            <h1 className="mt-4 text-4xl font-bold tracking-tight text-black sm:text-5xl">
              Certificate Details
            </h1>

            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700 sm:text-lg">
              View certificate metadata, blockchain fingerprint, issuer details,
              and verification status in one place.
            </p>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${statusPill}`}
          >
            {revoked ? (
              <AlertTriangle className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {loading ? "Loading..." : status || "Unknown"}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="print-card rounded-[28px] border border-white/40 bg-white/35 p-6 shadow-xl shadow-slate-200/60 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-8">
            <div className="rounded-[24px] border border-white/50 bg-white/70 p-6 shadow-sm">
              <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    <FileBadge2 className="h-3.5 w-3.5" />
                    Single Registration Certificate
                  </div>

                  <h2 className="mt-4 text-3xl font-bold tracking-tight text-black">
                    Onchain Registration Record
                  </h2>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    This digital certificate is anchored to Hyperledger Besu using a
                    cryptographic hash, enabling tamper detection and real-time trust verification.
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-700 px-5 py-4 text-white shadow-lg">
                  <p className="text-xs uppercase tracking-[0.25em] text-white/70">
                    Certificate
                  </p>
                  <p className="mt-2 text-lg font-semibold">
                    {certificateId || "N/A"}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <BadgeCheck className="h-4 w-4" />
                    Certificate ID
                  </p>
                  <p className="mt-2 text-lg font-semibold text-black">
                    {certificateId || "-"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    Issued At
                  </p>
                  <p className="mt-2 text-lg font-semibold text-black">
                    {issuedAt || "-"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <ShieldCheck className="h-4 w-4" />
                    Verification Status
                  </p>
                  <p className="mt-2 text-lg font-semibold text-black">
                    {status || "-"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <Wallet className="h-4 w-4" />
                    Issuer Wallet
                  </p>
                  <p className="mt-2 text-lg font-semibold text-black">
                    {shortAddress(issuer)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:col-span-2">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <Hash className="h-4 w-4" />
                    Blockchain Fingerprint
                  </p>
                  <p className="mt-2 break-all text-sm font-semibold text-black">
                    {onChainHash || "-"}
                  </p>
                </div>
              </div>

              <div className="mt-8 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50 p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-emerald-600 p-3 text-white shadow-md">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-base font-semibold text-emerald-700">
                      Blockchain Verification Ready
                    </p>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-700">
                      This certificate record is registered on-chain. Upload the corresponding
                      document on the verification page to confirm whether its fingerprint
                      matches the blockchain entry.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="print-card rounded-[28px] border border-white/40 bg-white/35 p-6 shadow-xl shadow-slate-200/60 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-black p-3 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-black">
                    Audit Summary
                  </h3>
                  <p className="text-sm text-slate-600">
                    On-chain verification metadata
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-white/50 bg-white/60 p-4 backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Contract Address</p>
                  <p className="mt-2 break-all text-sm font-semibold text-black">
                    {CONTRACT_ADDRESS}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/50 bg-white/60 p-4 backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Hash Snapshot</p>
                  <p className="mt-2 text-sm font-semibold text-black">
                    {shortHash(onChainHash)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/50 bg-white/60 p-4 backdrop-blur-xl">
                  <p className="text-sm text-slate-500">Revoked</p>
                  <p className="mt-2 text-sm font-semibold text-black">
                    {revoked ? "Yes" : "No"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/50 bg-white/60 p-4 backdrop-blur-xl">
                  <p className="flex items-center gap-2 text-sm text-slate-500">
                    <Link2 className="h-4 w-4" />
                    Verification Method
                  </p>
                  <p className="mt-2 text-sm font-semibold text-black">
                    SHA-256 document fingerprint compared against the blockchain record
                  </p>
                </div>
              </div>
            </div>

            <div className="no-print rounded-[28px] border border-white/40 bg-white/35 p-6 shadow-xl shadow-slate-200/60 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-7">
              <h3 className="text-2xl font-bold text-black">
              Verified certificate details
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Upload the certificate file and compare its fingerprint against the
                on-chain record to confirm authenticity.
              </p>

              <div className="mt-5 flex flex-col gap-3">
                <button
                  onClick={handleDownloadCertificate}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
                >
                  Download Certificate Details
                  <Download className="h-4 w-4" />
                </button>

                {/* <a
                  href={`/verify?certificateId=${encodeURIComponent(certificateId)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-black px-5 py-3 font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:opacity-90"
                >
                  Verify Certificate
                  <ArrowRight className="h-4 w-4" />
                </a> */}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}