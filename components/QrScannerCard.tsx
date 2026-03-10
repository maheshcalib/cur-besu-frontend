"use client";

import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function QrScannerCard() {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (scannerRef.current) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: 220 },
      false
    );

    scanner.render(
      (decodedText) => {
        window.location.href = decodedText;
        scanner.clear().catch(console.error);
      },
      () => {}
    );

    scannerRef.current = scanner;

    return () => {
      scanner.clear().catch(console.error);
    };
  }, []);

  return <div id="qr-reader" className="w-full rounded-xl bg-white p-4" />;
}