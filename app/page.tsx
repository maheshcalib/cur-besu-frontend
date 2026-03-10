import ConnectWallet from "@/components/ConnectWallet";
import CertificateRegistrationWizard from "@/components/CertificateRegistrationWizard";
import { Sparkles, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_45%,#eef2f7_100%)] text-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.08),transparent_26%),radial-gradient(circle_at_top_right,rgba(16,185,129,0.05),transparent_22%),radial-gradient(circle_at_bottom,rgba(148,163,184,0.08),transparent_30%)]" />

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-xl">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            Hyperledger Besu • Certificate Flow
          </div>

          <div className="mt-6 flex items-start gap-4">
            <div className="rounded-2xl bg-slate-900 p-3 text-white shadow-md">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
                Certificate Registration Flow
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg">
                Upload a PDF, preview it, generate a QR-enabled chamber certificate,
                and register the final certificate on Hyperledger Besu through a
                guided step-by-step process.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <ConnectWallet />
        </div>

        <CertificateRegistrationWizard />
      </div>
    </main>
  );
}