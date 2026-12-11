// Utility to generate QR code data URL for ticket PDF
import QRCode from 'qrcode';

/**
 * Generates a QR code as a Data URL (PNG base64) from the given string.
 * @param {string} text
 * @returns {Promise<string>} Data URL for QR code image
 */
export async function generateQRCodeDataUrl(text) {
  return await QRCode.toDataURL(text, { margin: 1, width: 160 });
}
