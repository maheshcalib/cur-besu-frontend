import { PDFDocument, rgb } from "pdf-lib";
import * as QRCode from "qrcode";

export async function embedQrInPdf(
  sourceFile: File,
  verifyUrl: string
): Promise<Blob> {
  const sourceBytes = await sourceFile.arrayBuffer();
  const pdfDoc = await PDFDocument.load(sourceBytes);

  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 220,
  });

  const qrImageBytes = await fetch(qrDataUrl).then((r) => r.arrayBuffer());
  const qrImage = await pdfDoc.embedPng(qrImageBytes);

  const pages = pdfDoc.getPages();
  const firstPage = pages[0];

  const { width, height } = firstPage.getSize();

  const panelWidth = 120;
  const panelHeight = 120;
  const rightMargin = 36;
  const topMargin = 60;

  const panelX = width - panelWidth - rightMargin;
  const panelY = height - panelHeight - topMargin;

  firstPage.drawRectangle({
    x: panelX,
    y: panelY,
    width: panelWidth,
    height: panelHeight,
    borderColor: rgb(0.82, 0.86, 0.9),
    borderWidth: 1.2,
    color: rgb(0.98, 0.99, 1),
  });

  const qrWidth = 90;
  const qrHeight = 90;
  const qrX = panelX + (panelWidth - qrWidth) / 2;
  const qrY = panelY + (panelHeight - qrHeight) / 2;

  firstPage.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrWidth,
    height: qrHeight,
  });

  const finalBytes = await pdfDoc.save();

  const pdfArrayBuffer = finalBytes.buffer.slice(
    finalBytes.byteOffset,
    finalBytes.byteOffset + finalBytes.byteLength
  ) as ArrayBuffer;

  return new Blob([pdfArrayBuffer], { type: "application/pdf" });
}
