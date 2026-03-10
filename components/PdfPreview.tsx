"use client";

import { useMemo } from "react";

type Props = {
  file: File | null;
  title?: string;
};

export default function PdfPreview({ file, title = "PDF Preview" }: Props) {
  const fileUrl = useMemo(() => {
    if (!file) return "";
    return URL.createObjectURL(file);
  }, [file]);

  if (!file) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
      <div className="mb-3">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="text-xs text-slate-500">{file.name}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <iframe
          src={fileUrl}
          className="h-[420px] w-full"
          title="PDF Preview"
        />
      </div>
    </div>
  );
}