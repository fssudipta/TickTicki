// Try this import method instead
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { generateTicketPdf } from './ticketPdfUtil.js';

dotenv.config();

class EmailService {
  constructor() {
    this.transporter = this.createTransporter();
  }

  createTransporter() {
    console.log('Creating email transporter...');
    
    if (process.env.EMAIL_SERVICE === 'gmail') {
      console.log('Using Gmail service');
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
    }

    console.log('Using SMTP service');
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendConfirmationEmail(emailData) {
    try {
      const {
        to,
        subject,
        booking,
        tickets
      } = emailData;

      // Generate PDF buffer from booking and tickets
      const pdfBuffer = await generateTicketPdf(booking, tickets);

      const mailOptions = {
        from: {
          name: process.env.EMAIL_FROM_NAME || 'TickTicki Support',
          address: process.env.EMAIL_FROM || process.env.EMAIL_USER
        },
        to: to,
        subject: subject,
        text: this.generatePlainTextContent({
          bookingId: booking.booking_id,
          status: booking.status,
          route: `${booking.start_location} → ${booking.end_location}`,
          vehicle: booking.vehicle_type,
          date: booking.date,
          totalTickets: tickets.length,
          totalAmount: tickets.reduce((sum, t) => sum + parseFloat(t.final_price), 0),
          tickets: tickets,
          bookingTime: booking.created_at
        }),
        attachments: [
          {
            filename: `ticket-${booking.booking_id}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ]
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  generatePlainTextContent(data) {
    const {
      bookingId,
      status,
      route,
      vehicle,
      date,
      totalTickets,
      totalAmount,
      tickets,
      bookingTime
    } = data;

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Confirmation - ${bookingId}</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f8f9fa;
            }
            .container {
                background: white;
                border-radius: 12px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                overflow: hidden;
            }
            .header {
                background: linear-gradient(135deg, #4f46e5, #7c3aed);
                color: white;
                padding: 30px;
                text-align: center;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: bold;
            }
            .header p {
                margin: 10px 0 0 0;
                opacity: 0.9;
                font-size: 16px;
            }
            .status-badge {
                display: inline-block;
                background: #10b981;
                color: white;
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 14px;
                font-weight: 600;
                text-transform: uppercase;
                margin-top: 15px;
                letter-spacing: 0.5px;
            }
            .content {
                padding: 30px;
            }
            .booking-summary {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 25px;
            }
            .summary-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 0;
                border-bottom: 1px solid #e2e8f0;
            }
            .summary-row:last-child {
                border-bottom: none;
                font-weight: bold;
                color: #4f46e5;
            }
            .summary-label {
                color: #64748b;
                font-weight: 500;
            }
            .summary-value {
                color: #1e293b;
                font-weight: 600;
            }
            .tickets-section {
                margin-top: 25px;
            }
            .ticket-item {
                background: white;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 15px;
                margin-bottom: 10px;
            }
            .ticket-item h4 {
                margin: 0 0 10px 0;
                color: #4f46e5;
                font-size: 16px;
            }
            .ticket-details {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                font-size: 14px;
            }
            .ticket-detail {
                display: flex;
                justify-content: space-between;
            }
            .route-display {
                background: #4f46e5;
                color: white;
                text-align: center;
                padding: 20px;
                border-radius: 8px;
                margin: 20px 0;
                font-size: 20px;
                font-weight: bold;
                letter-spacing: 1px;
            }
            .footer {
                background: #f1f5f9;
                padding: 25px;
                text-align: center;
                border-top: 1px solid #e2e8f0;
            }
            .footer p {
                margin: 5px 0;
                color: #64748b;
                font-size: 14px;
            }
            .booking-id {
                font-size: 18px;
                font-weight: bold;
                color: #1e293b;
                margin-bottom: 10px;
            }
            .important-note {
                background: #fef3cd;
                border: 1px solid #fbbf24;
                border-radius: 6px;
                padding: 15px;
                margin: 20px 0;
                color: #92400e;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎫 TickTicki</h1>
                <p>Your Booking is Confirmed!</p>
                <div class="status-badge">${status}</div>
            </div>
            
            <div class="content">
                <div class="route-display">
                    ${route}
                </div>
                
                <div class="booking-summary">
                    <div class="summary-row">
                        <span class="summary-label">Booking ID:</span>
                        <span class="summary-value">${bookingId}</span>
                    </div>
                    <div class="summary-row">
                        <span class="summary-label">Vehicle:</span>
                        <span class="summary-value">${vehicle}</span>
                    </div>
                    <div class="summary-row">
                        <span class="summary-label">Travel Date:</span>
                        <span class="summary-value">${date}</span>
                    </div>
                    <div class="summary-row">
                        <span class="summary-label">Total Tickets:</span>
                        <span class="summary-value">${totalTickets}</span>
                    </div>
                    <div class="summary-row">
                        <span class="summary-label">Total Amount:</span>
                        <span class="summary-value">৳${totalAmount}</span>
                    </div>
                </div>

                ${tickets && tickets.length > 0 ? `
                <div class="tickets-section">
                    <h3 style="color: #1e293b; margin-bottom: 15px;">🎫 Individual Tickets</h3>
                    ${tickets.map((ticket, index) => `
                    <div class="ticket-item">
                        <h4>Ticket ${index + 1}</h4>
                        <div class="ticket-details">
                            <div class="ticket-detail">
                                <span>Seat:</span>
                                <strong>${ticket.seat_number} (${ticket.class_name})</strong>
                            </div>
                            <div class="ticket-detail">
                                <span>Route:</span>
                                <strong>${ticket.origin} → ${ticket.destination}</strong>
                            </div>
                            <div class="ticket-detail">
                                <span>Price:</span>
                                <strong>৳${ticket.final_price}</strong>
                            </div>
                        </div>
                    </div>
                    `).join('')}
                </div>
                ` : ''}

                <div class="important-note">
                    <strong>📋 Important Notes:</strong><br>
                    • Please arrive at the station at least 30 minutes before departure<br>
                    • Keep this confirmation email and a valid ID for ticket verification<br>
                    • Contact support if you need to make any changes to your booking
                </div>
            </div>
            
            <div class="footer">
                <div class="booking-id">Booking ID: ${bookingId}</div>
                <p>Booked on: ${bookingTime}</p>
                <p>Thank you for choosing TickTicki!</p>
                <p style="margin-top: 15px; font-size: 12px;">
                    Need help? Contact us at support@tickticki.com
                </p>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  generatePlainTextContent(data) {
    const {
      bookingId,
      status,
      route,
      vehicle,
      date,
      totalTickets,
      totalAmount,
      tickets,
      bookingTime
    } = data;

    let textContent = `
🎫 TICKTICKI - BOOKING CONFIRMATION

Your booking is confirmed!
Status: ${status}

BOOKING DETAILS:
================
Booking ID: ${bookingId}
Route: ${route}
Vehicle: ${vehicle}
Travel Date: ${date}
Total Tickets: ${totalTickets}
Total Amount: ৳${totalAmount}
Booking Time: ${bookingTime}

`;

    if (tickets && tickets.length > 0) {
      textContent += `INDIVIDUAL TICKETS:
==================
`;
      tickets.forEach((ticket, index) => {
        textContent += `
Ticket ${index + 1}:
- Seat: ${ticket.seat_number} (${ticket.class_name})
- Route: ${ticket.origin} → ${ticket.destination}
- Price: ৳${ticket.final_price}
`;
      });
    }

    textContent += `
IMPORTANT NOTES:
===============
• Please arrive at the station at least 30 minutes before departure
• Keep this confirmation email and a valid ID for ticket verification
• Contact support if you need to make any changes to your booking

Thank you for choosing TickTicki!
Need help? Contact us at support@tickticki.com
`;

    return textContent;
  }

  async testConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Email service is ready to send emails');
      return true;
    } catch (error) {
      console.error('❌ Email service configuration error:', error.message);
      return false;
    }
  }
}

export default EmailService;