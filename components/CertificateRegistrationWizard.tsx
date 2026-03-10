"use client";

import { useState } from "react";
import { ethers } from "ethers";
import {
  Upload,
  Eye,
  QrCode,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import PdfPreview from "@/components/PdfPreview";
import PdfBlobPreview from "@/components/PdfBlobPreview";
import { embedQrInPdf } from "@/lib/embedQrInPdf";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "@/lib/contract";
import { sha256File } from "@/lib/hash";

const KALEIDO_CHAIN_ID = Number(
  process.env.NEXT_PUBLIC_KALEIDO_CHAIN_ID || "1337"
);
const KALEIDO_CHAIN_ID_HEX =
  process.env.NEXT_PUBLIC_KALEIDO_CHAIN_ID_HEX || "0x539";
const KALEIDO_NETWORK_NAME =
  process.env.NEXT_PUBLIC_KALEIDO_NETWORK_NAME || "Kaleido Besu";
const KALEIDO_RPC_URL = process.env.NEXT_PUBLIC_KALEIDO_RPC_URL || "";

async function ensureKaleidoNetwork() {
  const ethereum = (window as any).ethereum;

  if (!ethereum) {
    toast.error("MetaMask not found");
    return false;
  }

  if (!KALEIDO_RPC_URL) {
    toast.error("Kaleido RPC URL is missing");
    return false;
  }

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: KALEIDO_CHAIN_ID_HEX }],
    });
    return true;
  } catch (switchError: any) {
    if (switchError.code === 4902) {
      try {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: KALEIDO_CHAIN_ID_HEX,
              chainName: KALEIDO_NETWORK_NAME,
              rpcUrls: [KALEIDO_RPC_URL],
              nativeCurrency: {
                name: "ETH",
                symbol: "ETH",
                decimals: 18,
              },
            },
          ],
        });
        return true;
      } catch (addError) {
        console.error(addError);
        toast.error("Unable to add Kaleido network");
        return false;
      }
    }

    console.error(switchError);
    toast.warning(`Please switch MetaMask to ${KALEIDO_NETWORK_NAME}`);
    return false;
  }
}

const steps = [
  "Upload Document",
  "Preview Source",
  "QR Certificate",
  "Submitted",
];

export default function CertificateRegistrationWizard() {
  const [step, setStep] = useState(1);
  const [certificateId, setCertificateId] = useState("CUR-2026-0001");
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [stampedPdfBlob, setStampedPdfBlob] = useState<Blob | null>(null);
  const [issuer, setIssuer] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [txHash, setTxHash] = useState("");
  const [finalHash, setFinalHash] = useState("");
  const [loading, setLoading] = useState(false);

  function resetGeneratedState() {
    setStampedPdfBlob(null);
    setIssuer("");
    setIssuedAt("");
    setVerifyUrl("");
    setTxHash("");
    setFinalHash("");
  }

  function handleSourceUpload(file: File | null) {
    setSourceFile(file);
    resetGeneratedState();
  }

  function nextFromUpload() {
    if (!sourceFile) {
      toast.warning("Please upload a PDF document first");
      return;
    }

    if (sourceFile.type !== "application/pdf") {
      toast.error("Only PDF documents are allowed");
      return;
    }

    setStep(2);
  }

  function prevStep() {
    setStep((prev) => Math.max(prev - 1, 1));
  }

  async function generateQrEmbeddedCertificate() {
    if (!sourceFile) {
      toast.warning("Please upload a PDF document first");
      return;
    }

    if (sourceFile.type !== "application/pdf") {
      toast.error("Only PDF documents are allowed");
      return;
    }

    try {
      setLoading(true);

      const detailsUrl = `${window.location.origin}/certificate?certificateId=${encodeURIComponent(
        certificateId
      )}`;

      setVerifyUrl(detailsUrl);

      const blob = await embedQrInPdf(sourceFile, detailsUrl);
      setStampedPdfBlob(blob);

      toast.success("QR-embedded certificate generated successfully");
      setStep(3);
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate QR-embedded certificate");
    } finally {
      setLoading(false);
    }
  }

  async function submitToBlockchain() {
    if (!(window as any).ethereum) {
      toast.error("MetaMask not found");
      return;
    }

    if (!stampedPdfBlob) {
      toast.warning("Please generate the QR-embedded certificate first");
      return;
    }

    const ok = await ensureKaleidoNetwork();
    if (!ok) return;

    try {
      setLoading(true);

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const network = await provider.getNetwork();

      if (Number(network.chainId) !== KALEIDO_CHAIN_ID) {
        toast.warning(`Wrong network. Switch MetaMask to ${KALEIDO_NETWORK_NAME}`);
        return;
      }

      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      const now = new Date().toLocaleString();

      setIssuer(signerAddress);
      setIssuedAt(now);

      const generatedFile = new File(
        [stampedPdfBlob],
        `${certificateId}-qr-embedded.pdf`,
        { type: "application/pdf" }
      );

      const fileHash = await sha256File(generatedFile);
      setFinalHash(fileHash);

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      const tx = await contract.registerCertificate(certificateId, fileHash);
      await tx.wait();

      setTxHash(tx.hash);
      toast.success("Certificate registered successfully on Kaleido");
      setStep(4);
    } catch (err: any) {
      console.error(err);

      if (err?.reason) {
        toast.error(`Registration failed: ${err.reason}`);
      } else if (err?.shortMessage) {
        toast.error(`Registration failed: ${err.shortMessage}`);
      } else {
        toast.error("Registration failed");
      }
    } finally {
      setLoading(false);
    }
  }

  function downloadFinalCertificate() {
    if (!stampedPdfBlob) {
      toast.warning("No submitted certificate available");
      return;
    }

    const url = URL.createObjectURL(stampedPdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${certificateId}-submitted-certificate.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function registerNewCertificate() {
    setStep(1);
    setCertificateId("CUR-2026-0001");
    setSourceFile(null);
    resetGeneratedState();
  }

  return (
    <div className="rounded-[28px] border border-white/70 bg-white/65 p-6 shadow-xl shadow-slate-200/70 backdrop-blur-2xl sm:p-8">
      <div className="mb-8">
        <div className="flex flex-wrap gap-3">
          {steps.map((label, index) => {
            const current = index + 1;
            const active = step === current;
            const done = step > current;

            return (
              <div
                key={label}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                  active
                    ? "border border-indigo-200 bg-indigo-50 text-indigo-700"
                    : done
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-slate-200 bg-slate-100 text-slate-500"
                }`}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : <span>{current}</span>}
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Upload className="h-3.5 w-3.5" />
              Step 1
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Upload Certificate
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Upload the source PDF document that will be used to generate the final certificate with an embedded verification QR.
            </p>
          </div>

          <div className="grid gap-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Certificate ID
              </label>
              <input
                value={certificateId}
                onChange={(e) => {
                  setCertificateId(e.target.value);
                  resetGeneratedState();
                }}
                placeholder="CUR-2026-0001"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Upload Source PDF
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => handleSourceUpload(e.target.files?.[0] ?? null)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition file:mr-3 file:rounded-xl file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-slate-700 focus:border-slate-900"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={nextFromUpload}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Eye className="h-3.5 w-3.5" />
              Step 2
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Preview Uploaded Certificate
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Review the original source PDF before generating the final QR-embedded certificate.
            </p>
          </div>

          <PdfPreview file={sourceFile} title="Uploaded Source Certificate" />

          <div className="flex justify-between">
            <button
              onClick={prevStep}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <button
              onClick={generateQrEmbeddedCertificate}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black disabled:opacity-50"
            >
              {loading ? "Generating..." : "Generate Certificate with QR"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <QrCode className="h-3.5 w-3.5" />
              Step 3
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Preview QR-Embedded Certificate
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              This is the final certificate PDF with the verification QR embedded inside the uploaded document.
            </p>
          </div>

          <PdfBlobPreview
            blob={stampedPdfBlob}
            title="QR-Embedded Certificate Preview"
          />

          <div className="flex justify-between">
            <button
              onClick={prevStep}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <button
              onClick={submitToBlockchain}
              disabled={loading || !stampedPdfBlob}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit to Blockchain"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Step 4
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">
              Certificate Submitted Successfully
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              The QR-embedded certificate has been hashed and registered on Kaleido.
            </p>
          </div>

          <PdfBlobPreview
            blob={stampedPdfBlob}
            title="Submitted Certificate with Embedded QR"
          />

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BadgeCheck className="h-4 w-4 text-slate-700" />
                Final Registered Certificate Hash
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {finalHash || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Blockchain Transaction Hash
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {txHash || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Issuer Wallet
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {issuer || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Issued At
              </p>
              <p className="mt-1 text-xs leading-6 text-slate-600">
                {issuedAt || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Verification URL
              </p>
              <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                {verifyUrl || "-"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={downloadFinalCertificate}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black"
            >
              Download Submitted Certificate
            </button>

            <button
              onClick={registerNewCertificate}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
            >
              Register New Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}