/**
 * Returns HTML string for the ticket PDF, filled with dynamic data.
 * @param {Object} booking - Booking info
 * @param {Array} tickets - List of ticket objects
 * @returns {string} HTML string
 */
// Accept qrCodeDataUrl as an optional param
export function renderTicketHtml(booking, tickets, qrCodeDataUrl) {
  // Calculate total price
  const totalAmount = tickets.reduce((sum, t) => sum + parseFloat(t.final_price), 0);
  const ticketRows = tickets.map((ticket, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${ticket.seat_number}</td>
      <td>${ticket.class_name}</td>
      <td>${ticket.origin} → ${ticket.destination}</td>
      <td>৳${ticket.final_price}</td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Train Ticket - ${booking.booking_id}</title>
    <style>
      body {
        font-family: 'Segoe UI', Arial, sans-serif;
        background: linear-gradient(120deg, #e0e7ff 0%, #f8fafc 100%);
        margin: 0; padding: 0;
      }
      .ticket-container {
        max-width: 700px;
        margin: 30px auto;
        background: #fff;
        border-radius: 18px;
        box-shadow: 0 4px 24px #6366f11a, 0 1.5px 8px #6366f133;
        padding: 36px 36px 28px 36px;
        border: 2.5px solid #6366f1;
        position: relative;
        overflow: hidden;
      }
      .ticket-header {
        background: linear-gradient(90deg, #6366f1 0%, #22d3ee 100%);
        color: #fff;
        border-radius: 12px 12px 0 0;
        padding: 24px 0 12px 0;
        box-shadow: 0 2px 12px #6366f155;
        text-align: center;
        margin: -36px -36px 24px -36px;
      }
      .ticket-header h1 {
        margin: 0;
        font-size: 2.2em;
        letter-spacing: 1px;
        font-weight: 700;
        text-shadow: 0 1px 8px #2221;
      }
      .ticket-header h2 {
        margin: 0;
        font-size: 1.1em;
        font-weight: 400;
        letter-spacing: 0.5px;
        opacity: 0.92;
      }
      .info-table {
        width: 100%;
        margin-bottom: 24px;
        border-radius: 8px;
        background: #f1f5f9;
        box-shadow: 0 1px 3px #6366f111;
      }
      .info-table td {
        padding: 8px 0 8px 8px;
      }
      .info-table .label {
        color: #6366f1;
        width: 40%;
        font-weight: 600;
        letter-spacing: 0.5px;
      }
      .info-table .value {
        color: #0f172a;
        font-weight: bold;
      }
      .ticket-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 12px;
        background: #f8fafc;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 1px 4px #6366f111;
      }
      .ticket-table th, .ticket-table td {
        border: 1.5px solid #a5b4fc;
        padding: 10px 8px;
        text-align: center;
      }
      .ticket-table th {
        background: linear-gradient(90deg, #6366f1 0%, #22d3ee 100%);
        color: #fff;
        font-weight: 600;
        letter-spacing: 0.5px;
        font-size: 1.04em;
      }
      .ticket-table tr:nth-child(even) td {
        background: #e0e7ff;
      }
      .ticket-table tr:nth-child(odd) td {
        background: #f1f5f9;
      }
      .summary {
        margin-top: 22px;
        text-align: right;
        font-size: 1.18em;
        color: #0ea5e9;
        font-weight: 600;
      }
      .ticket-footer {
        margin-top: 28px;
        text-align: center;
        color: #64748b;
        font-size: 1em;
        opacity: 0.92;
      }
      .ticket-badge {
        display: inline-block;
        background: linear-gradient(90deg, #22d3ee 0%, #6366f1 100%);
        color: #fff;
        border-radius: 24px;
        padding: 6px 20px;
        font-size: 1.01em;
        font-weight: 600;
        letter-spacing: 0.8px;
        margin-bottom: 10px;
        box-shadow: 0 2px 8px #22d3ee22;
      }
      .qr-box {
        position: absolute;
        top: 74px;
        right: 24px;
        width: 90px;
        height: 90px;
        background: #fff;
        border: 2px dashed #6366f1;
        border-radius: 14px;
        padding: 7px;
        box-shadow: 0 2px 8px #6366f122;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    </style>
  </head>
  <body>
    <div class="ticket-container">
      <!-- Dynamic heading with icon -->
      ${(() => {
        let icon = '🎫', label = 'Ticket';
        switch ((booking.vehicle_type || '').toLowerCase()) {
          case 'train':
            icon = '🚆'; label = 'Train Ticket'; break;
          case 'bus':
            icon = '🚌'; label = 'Bus Ticket'; break;
          case 'plane':
          case 'flight':
          case 'airplane':
            icon = '✈️'; label = 'Flight Ticket'; break;
          default:
            icon = '🎫'; label = 'Ticket';
        }
        return `<div class="ticket-header"><span style='font-size:2.5em;vertical-align:middle;'>${icon}</span><h1 style='display:inline;margin-left:12px;vertical-align:middle;'>${label} Confirmation</h1></div>`;
      })()}
      <h2>Booking ID: ${booking.booking_id}</h2>
      <table class="info-table">
        <tr><td class="label">Passenger:</td><td class="value">${booking.user_name}</td></tr>
        <tr><td class="label">Email:</td><td class="value">${booking.email}</td></tr>
        <tr><td class="label">Status:</td><td class="value">${booking.status}</td></tr>
        <tr><td class="label">Date:</td><td class="value">${booking.date}</td></tr>
        <tr><td class="label">Vehicle:</td><td class="value">${booking.vehicle_type} (${booking.registration_number})</td></tr>
        <tr><td class="label">Route:</td><td class="value">${booking.start_location} → ${booking.end_location}</td></tr>
        <tr><td class="label">Booking Time:</td><td class="value">${booking.created_at}</td></tr>
      </table>
      <!-- QR Code section -->
      ${qrCodeDataUrl ? `<div class="qr-box"><img src="${qrCodeDataUrl}" width="76" height="76" alt="QR Code" /></div>` : ''}
      <table class="ticket-table">
        <thead>
          <tr><th>#</th><th>Seat</th><th>Class</th><th>Route</th><th>Price</th></tr>
        </thead>
        <tbody>
          ${ticketRows}
        </tbody>
      </table>
      <div class="summary">
        <span>Total Amount: <strong>৳${totalAmount}</strong></span>
      </div>
      <div style="margin-top:28px;text-align:center;font-size:0.95em;color:#888;">Thank you for booking with TickTicki!</div>
    </div>
  </body>
  </html>
  `;
}
