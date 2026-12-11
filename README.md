# TickTicki: An E-Ticketing Platform  
**CSE 216: Database Sessional Project**

## Project Team
- **Shahriar Alam Patwary** — ID: 2205062  
- **Fatima Sad Sudipta** — ID: 2205063

---

## Overview
**TickTicki** is a comprehensive e-ticketing system designed to facilitate seamless ticket booking, schedule management, and refund handling for both users and administrators. The system emphasizes robust validation, efficient database design, and real-world usability.

---

## User Module

### Workflow
- **Home → Signup/Login → Dashboard**
- Strict input validation:  
  - Phone number: Exactly 11 digits  
  - NID: Proper format required

### User Functionalities
- **Profile Management**: View and edit personal information  
- **Feedback System**: Send complaints or feedback to the admin  
- **Ticket Search & Booking**: Search schedules and book tickets  
- **Booking Flow**:  
  `Schedule → Booking → Payment Gateway → Confirmation`  
    - Select seats via an interactive layout  
    - Payment confirmation triggers PDF and email generation  
    - If paid within 5 minutes → status = `Confirmed`  
    - If not → status = `Cancelled`  
    - Pending status is handled in real-time  

- **My Tickets**:  
  - View all confirmed/pending/cancelled bookings  
  - Request refund (if eligible)

---

## Admin Module

### Admin Functionalities
- **View Total Bookings**: Monitor overall system usage  
- **Post Notices**: Send announcements to users  
- **Review Feedback**: Respond to user complaints  
- **Manage Refunds**: Handle refund requests via automated system  
- **Generate Reports**: Monthly booking and revenue data  
- **Manage Routes**: Add, edit, and update route details  
- **Update Pricing**: Modify base prices for individual routes

---

## Triggers

| Trigger Name              | Table            | Purpose                                           |
|--------------------------|------------------|---------------------------------------------------|
| `trg_validate_stop_sequence` | `Tickets`         | Ensures origin station comes before destination   |
| `trg_update_class_capacity`  | `Tickets`         | Updates seat capacity count after booking         |
| `trg_validate_refund_amount` | `Refunds`         | Refund amount cannot exceed original payment      |
| `trg_validate_booking_id`    | `SeatReservations`| Ensures seat is booked before reservation         |

---

## Functions and Queries
The system uses custom functions and complex SQL logic to maintain consistency:
- `validate_stop_sequence()`