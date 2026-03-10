"use client";

import { useMemo } from "react";

type Props = {
  blob?: Blob | null;
  file?: File | null;
  title?: string;
};

export default function PdfBlobPreview({
  blob,
  file,
  title = "PDF Preview",
}: Props) {
  const url = useMemo(() => {
    const source = blob || file;
    if (!source) return "";
    return URL.createObjectURL(source);
  }, [blob, file]);

  if (!blob && !file) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
      <div className="mb-3">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <iframe src={url} className="h-[520px] w-full" title={title} />
      </div>
    </div>
  );
}