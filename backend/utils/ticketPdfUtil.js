import puppeteer from "puppeteer";
import { generateQRCodeDataUrl } from './qrcodeUtil.js';
import { renderTicketHtml } from './ticketPdfTemplate.js';

/**
 * Generate a PDF from ticket data using Puppeteer, with QR code.
 * @param {Object} booking - Booking info
 * @param {Array} tickets - Ticket list
 * @returns {Buffer} - The PDF buffer.
 */
export async function generateTicketPdf(booking, tickets) {
  // Compose unique QR payload
  const qrPayload = JSON.stringify({
    booking_id: booking.booking_id,
    user: booking.user_name,
    date: booking.date,
    vehicle: booking.vehicle_type
  });
  const qrCodeDataUrl = await generateQRCodeDataUrl(qrPayload);
  const html = renderTicketHtml(booking, tickets, qrCodeDataUrl);

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: { top: 30, bottom: 30, left: 20, right: 20 }
  });
  await browser.close();
  return pdfBuffer;
}

