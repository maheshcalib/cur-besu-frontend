"use client";

import { Suspense } from "react";
import VerifyPageContent from "@/components/VerifyPageContent";

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="p-10 text-black">Loading verification page...</div>}>
      <VerifyPageContent />
    </Suspense>
  );
}