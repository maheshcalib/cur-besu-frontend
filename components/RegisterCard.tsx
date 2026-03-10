"use client";

import { useRef, useState } from "react";
import { ethers } from "ethers";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  FilePlus2,
  CheckCircle2,
  BadgeCheck,
  FileText,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "@/lib/contract";
import { sha256File } from "@/lib/hash";
import PdfPreview from "@/components/PdfPreview";
import GeneratedCertificatePreview from "@/components/GeneratedCertificatePreview";

const BESU_CHAIN_ID = 2026;
const BESU_CHAIN_ID_HEX = "0x7ea";

async function ensureBesuNetwork() {
  const ethereum = (window as any).ethereum;

  if (!ethereum) {
    toast.error("MetaMask not found");
    return false;
  }

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: BESU_CHAIN_ID_HEX }],
    });
    return true;
  } catch (switchError: any) {
    if (switchError.code === 4902) {
      try {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: BESU_CHAIN_ID_HEX,
              chainName: "Besu Local",
              rpcUrls: ["http://localhost:8545"],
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
        toast.error("Unable to add Besu Local network");
        return false;
      }
    }

    console.error(switchError);
    toast.warning("Please switch MetaMask to Besu Local");
    return false;
  }
}

export default function RegisterCard() {
  const certificateRef = useRef<HTMLDivElement>(null);

  const [certificateId, setCertificateId] = useState("CUR-2026-0001");
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [generatedPdfBlob, setGeneratedPdfBlob] = useState<Blob | null>(null);
  const [issuer, setIssuer] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [txHash, setTxHash] = useState("");
  const [finalHash, setFinalHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSourceUpload = (file: File | null) => {
    setSourceFile(file);
    setSubmitted(false);
    setGeneratedPdfBlob(null);
    setTxHash("");
    setFinalHash("");
  };

  async function generateCertificatePdfBlob() {
    if (!certificateRef.current) throw new Error("Certificate preview not ready");

    const canvas = await html2canvas(certificateRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = 210;
    const pdfHeight = 297;

    pdf.addImage(imgData, "PNG", 8, 8, pdfWidth - 16, pdfHeight - 16);

    const blob = pdf.output("blob");
    return blob;
  }

  async function handleSubmitToBlockchain() {
    if (!(window as any).ethereum) {
      toast.error("MetaMask not found");
      return;
    }

    if (!sourceFile) {
      toast.warning("Please upload a PDF certificate");
      return;
    }

    if (sourceFile.type !== "application/pdf") {
      toast.error("Only PDF documents are allowed");
      return;
    }

    const ok = await ensureBesuNetwork();
    if (!ok) return;

    try {
      setLoading(true);

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const network = await provider.getNetwork();

      if (Number(network.chainId) !== BESU_CHAIN_ID) {
        toast.warning("Wrong network. Switch MetaMask to Besu Local");
        return;
      }

      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      setIssuer(signerAddress);

      const now = new Date().toLocaleString();
      setIssuedAt(now);

      const detailsUrl = `http://localhost:3000/certificate?certificateId=${encodeURIComponent(
        certificateId
      )}`;
      setVerifyUrl(detailsUrl);

      // allow UI to render updated preview first
      await new Promise((resolve) => setTimeout(resolve, 300));

      const pdfBlob = await generateCertificatePdfBlob();
      setGeneratedPdfBlob(pdfBlob);

      const generatedFile = new File([pdfBlob], `${certificateId}-final.pdf`, {
        type: "application/pdf",
      });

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
      setSubmitted(true);

      toast.success("Certificate registered successfully on blockchain");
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

  function handleDownloadSubmittedCertificate() {
    if (!generatedPdfBlob) {
      toast.warning("No generated certificate available to download");
      return;
    }

    const url = URL.createObjectURL(generatedPdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${certificateId}-submitted-certificate.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="group rounded-[28px] border border-white/70 bg-white/65 p-6 shadow-xl shadow-slate-200/70 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-7">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <FilePlus2 className="h-3.5 w-3.5" />
            Registration Flow
          </div>

          <h2 className="mt-3 flex items-center gap-3 text-2xl font-bold text-slate-950 sm:text-3xl">
            <FileText className="h-7 w-7 text-slate-800" />
            Register QR-Embedded Certificate
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Upload a certificate, preview it, generate a new QR-enabled certificate,
            and submit the final version to blockchain.
          </p>
        </div>

        <div
          className={`hidden rounded-full px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
            submitted
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border border-slate-200 bg-slate-100 text-slate-600"
          }`}
        >
          {submitted ? "Submitted" : "Draft"}
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Certificate ID
          </label>
          <input
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            placeholder="CUR-2026-0001"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Upload Source PDF Certificate
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => handleSourceUpload(e.target.files?.[0] ?? null)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition file:mr-3 file:rounded-xl file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-slate-700 focus:border-slate-900"
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <PdfPreview file={sourceFile} title="1. Uploaded Certificate Preview" />

          {(sourceFile || verifyUrl) && (
            <GeneratedCertificatePreview
              ref={certificateRef}
              certificateId={certificateId}
              issuer={issuer || "Will be assigned at submit"}
              fileName={sourceFile?.name || "Uploaded certificate.pdf"}
              issuedAt={issuedAt || "Will be generated at submit"}
              verifyUrl={
                verifyUrl ||
                `http://localhost:3000/certificate?certificateId=${encodeURIComponent(
                  certificateId
                )}`
              }
            />
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleSubmitToBlockchain}
            disabled={loading || !sourceFile}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit (Blockchain Registration)"}
            <ArrowRight className="h-4 w-4" />
          </button>

          {submitted && generatedPdfBlob && (
            <button
              onClick={handleDownloadSubmittedCertificate}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
            >
              Download Submitted Certificate with QR
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {(txHash || finalHash) && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5">
            {finalHash && (
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Final Registered Certificate Hash
                </p>
                <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                  {finalHash}
                </p>
              </div>
            )}

            {txHash && (
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Blockchain Transaction Hash
                </p>
                <p className="mt-1 break-all text-xs leading-6 text-slate-600">
                  {txHash}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}