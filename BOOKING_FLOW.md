# Booking Flow Integration

This document describes the integrated booking flow with backend integration, payment timeout handling, and ticket generation.

## Overview

The booking system now includes:
- Backend integration for actual booking creation
- 2-minute payment timeout
- Automatic booking cancellation on timeout
- Seat reservation system
- Ticket generation and download
- Database triggers for data integrity

## Flow Description

### 1. Seat Selection
- User selects seats from the available seat layout
- Frontend shows real-time seat availability
- Selected seats are highlighted and can be deselected

### 2. Booking Creation
When user clicks "Confirm & Proceed to Payment":
- Frontend sends booking request to backend
- Backend creates booking with status "pending"
- Tickets are created for each selected seat
- Booking ID is returned to frontend

### 3. Payment Processing
- 2-minute countdown timer starts
- User must complete payment within 2 minutes
- Timer shows remaining time in MM:SS format
- If timer expires, booking is automatically cancelled

### 4. Payment Confirmation
When user clicks "Complete Payment":
- Backend checks if 2 minutes have passed
- If timeout: booking status becomes "cancelled" and tickets are deleted
- If successful: booking status becomes "confirmed"
- Seat reservations are created for each ticket

### 5. Confirmation Page
- Shows real booking details from database
- Displays individual ticket information
- Provides download option for ticket (text file)
- Clears booking data from localStorage on unmount

## Backend API Endpoints

### POST /api/bookings/create
Creates a new booking with pending status.

**Request Body:**
```json
{
  "scheduleId": 1,
  "selectedSeats": [
    {
      "seatNumber": "A1",
      "classId": 1,
      "price": 500.00
    }
  ],
  "userId": 1
}
```

**Response:**
```json
{
  "success": true,
  "bookingId": 123,
  "createdAt": "2024-01-15T10:30:00Z",
  "message": "Booking created successfully with pending status"
}
```

### POST /api/bookings/confirm-payment
Confirms payment and updates booking status.

**Request Body:**
```json
{
  "bookingId": 123
}
```

**Response:**
```json
{
  "success": true,
  "bookingId": 123,
  "status": "confirmed",
  "message": "Payment confirmed and booking status updated"
}
```

### GET /api/bookings/:bookingId/ticket
Gets ticket details for PDF generation.

**Response:**
```json
{
  "booking": {
    "booking_id": 123,
    "status": "confirmed",
    "created_at": "2024-01-15T10:30:00Z",
    "user_name": "John Doe",
    "email": "john@example.com",
    "date": "2024-01-20",
    "vehicle_type": "train",
    "registration_number": "TR-001",
    "start_location": "Dhaka",
    "end_location": "Chittagong",
    "ticket_price": 500.00
  },
  "tickets": [
    {
      "ticket_id": 456,
      "seat_number": "A1",
      "final_price": 500.00,
      "class_name": "First Class",
      "origin": "Dhaka",
      "destination": "Chittagong"
    }
  ]
}
```

## Database Triggers

### 1. validate_stop_sequence()
- Validates that origin stop comes before destination stop
- Triggered before INSERT/UPDATE on Tickets table

### 2. update_class_capacity()
- Automatically updates booked_seats count in ClassCapacity
- Triggered after INSERT/DELETE on Tickets table

### 3. validate_refund_amount()
- Ensures refund amount doesn't exceed payment amount
- Triggered before INSERT/UPDATE on Refunds table

### 4. validate_booking_id()
- Ensures booking_id is set when status is "booked"
- Triggered before INSERT/UPDATE on SeatReservations table

## Cleanup Script

The system includes a cleanup script for expired bookings:
```bash
node backend/scripts/cleanup-expired-bookings.js
```

This should be run as a cron job every minute to clean up expired pending bookings.

## Testing

Run the test script to verify the booking flow:
```bash
node backend/scripts/test-booking-flow.js
```

## Frontend Changes

### Booking Component
- Added real backend integration
- 2-minute payment timer
- Error handling for timeouts
- Booking ID display during payment

### Confirmation Component
- Fetches real booking data from backend
- Shows actual ticket details
- Download functionality for tickets
- Automatic cleanup of localStorage

## Error Handling

- Payment timeout (408 status)
- Booking not found (404 status)
- Database constraint violations
- Network errors

## Security Considerations

- Rate limiting via Arcjet
- Input validation on all endpoints
- SQL injection prevention via parameterized queries
- CORS configuration for frontend-backend communication 