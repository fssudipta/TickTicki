# Pending Tickets Feature

## Overview

The TickTicki application now includes a comprehensive pending tickets management system that automatically filters out expired pending tickets and provides a "Continue Payment" button for tickets within the 5-minute payment window.

## Features Implemented

### 1. **Automatic Time-Based Filtering**
- Pending tickets older than 5 minutes are automatically filtered out from the MyTickets view
- Real-time countdown timer shows remaining time for pending tickets
- Tickets are automatically removed from the UI when they expire

### 2. **Continue Payment Functionality**
- "Continue Payment" button appears for pending tickets within the 5-minute window
- Integrates with the existing SSL payment gateway
- Validates booking status and time constraints before allowing payment continuation

### 3. **Real-Time Timer Display**
- Countdown timer shows remaining time in MM:SS format
- Visual indicator with clock icon for pending tickets
- Automatic ticket removal when timer reaches zero

## Backend Changes

### 1. Enhanced `getUserTickets` Function

**File**: `backend/controllers/bookingController.js`

```javascript
// Filter out pending tickets older than 5 minutes
const filteredTickets = tickets.filter(ticket => {
  if (ticket.status === 'pending') {
    const minutesSinceBooking = parseFloat(ticket.minutes_since_booking) || 0;
    console.log(`Ticket ${ticket.id} (booking ${ticket.booking_id}): ${minutesSinceBooking.toFixed(2)} minutes since booking`);
    
    if (minutesSinceBooking > 5) {
      console.log(`Removing expired pending ticket ${ticket.id}`);
      return false;
    }
  }
  return true;
});
```

**Key Features**:
- Calculates time difference between current time and booking creation
- Filters out pending tickets older than 5 minutes
- Logs filtering decisions for debugging

### 2. New `continuePayment` Endpoint

**File**: `backend/controllers/bookingController.js`

```javascript
// POST /api/bookings/continue-payment
export const continuePayment = async (req, res) => {
  const { bookingId } = req.body;
  const userId = req.user.userId;
  
  // Validates booking ownership and time constraints
  // Returns booking details and amount for payment gateway
}
```

**Key Features**:
- Validates booking ownership
- Checks if booking is still within 5-minute window
- Returns booking details and payment amount
- Calculates remaining time for UI display

### 3. New Route

**File**: `backend/routes/bookingRoutes.js`

```javascript
// Continue payment for pending bookings
router.post("/continue-payment", authenticateWithRefresh, continuePayment);
```

## Frontend Changes

### 1. Enhanced MyTickets Component

**File**: `frontend/src/components/MyTickets.js`

#### Timer Management
```javascript
// Timer effect for pending tickets
useEffect(() => {
  const timers = {};
  
  tickets.forEach(ticket => {
    if (ticket.status === 'pending' && ticket.booking_date) {
      const bookingTime = new Date(ticket.booking_date).getTime();
      const now = new Date().getTime();
      const timeDiff = now - bookingTime;
      const minutesElapsed = timeDiff / (1000 * 60);
      const timeRemaining = Math.max(0, 5 - minutesElapsed);
      
      if (timeRemaining > 0) {
        timers[ticket.id] = setInterval(() => {
          // Update timer and remove expired tickets
        }, 1000);
      }
    }
  });
  
  return () => {
    Object.values(timers).forEach(timer => clearInterval(timer));
  };
}, [tickets]);
```

#### Payment Continuation
```javascript
const handleContinuePayment = async (bookingId) => {
  try {
    const response = await axios.post(
      `http://${backendHost}:${backendPort}/api/bookings/continue-payment`,
      { bookingId },
      { withCredentials: true }
    );

    if (response.data.success) {
      setCurrentBookingId(bookingId);
      setCurrentAmount(response.data.amount);
      setShowPayment(true);
    }
  } catch (err) {
    setError(err.response?.data?.error || 'Failed to continue payment');
  }
};
```

### 2. UI Enhancements

#### Timer Display
```javascript
{ticket.status === 'pending' && ticket.timeRemaining && (
  <div className="flex items-center space-x-1 text-yellow-600 dark:text-yellow-400">
    <Clock className="w-4 h-4" />
    <span className="text-sm font-medium">
      {formatTimeRemaining(ticket.timeRemaining)}
    </span>
  </div>
)}
```

#### Continue Payment Button
```javascript
{ticket.status === 'pending' && ticket.timeRemaining && ticket.timeRemaining > 0 && (
  <button
    onClick={() => handleContinuePayment(ticket.booking_id)}
    className="w-full bg-[#99BC85] hover:bg-[#87a673] text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
  >
    <CreditCard className="w-4 h-4" />
    <span>Continue Payment</span>
  </button>
)}
```

## API Endpoints

### 1. GET `/api/bookings/tickets/user`
- Returns user tickets with automatic filtering of expired pending tickets
- Includes time calculation for pending tickets
- Filters out tickets older than 5 minutes

### 2. POST `/api/bookings/continue-payment`
- Validates booking ownership and time constraints
- Returns booking details and payment amount
- Calculates remaining time for UI display

**Request Body**:
```json
{
  "bookingId": 123
}
```

**Response**:
```json
{
  "success": true,
  "booking": {
    "booking_id": 123,
    "status": "pending",
    "created_at": "2024-01-15T10:30:00Z",
    "vehicle_type": "train",
    "start_location": "Dhaka",
    "end_location": "Chittagong"
  },
  "amount": 500.00,
  "timeRemaining": 2.5,
  "message": "Payment can be continued"
}
```

## User Experience

### 1. **Pending Ticket Display**
- Pending tickets show a yellow status badge
- Countdown timer displays remaining time
- "Continue Payment" button appears for valid tickets

### 2. **Automatic Cleanup**
- Expired tickets are automatically removed from the view
- No manual intervention required
- Clean, uncluttered interface

### 3. **Payment Continuation**
- Seamless integration with SSL payment gateway
- Same payment flow as initial booking
- Automatic page refresh after successful payment

## Testing

A test script `backend/test-pending-tickets.js` was created to verify functionality:

```bash
node backend/test-pending-tickets.js
```

The test verifies:
1. Expired pending tickets are correctly filtered out
2. Recent pending tickets are displayed correctly
3. Time calculations are accurate
4. Continue payment validation works properly

## Security Features

### 1. **Time Validation**
- Server-side validation of booking age
- Prevents manipulation of client-side timers
- Database-level time calculations

### 2. **Ownership Validation**
- Ensures users can only continue payment for their own bookings
- JWT token validation for all endpoints
- Proper error handling for unauthorized access

### 3. **Payment Gateway Integration**
- Uses existing SSL payment validation
- Maintains security standards
- Proper error handling and logging

## Benefits

### 1. **User Experience**
- Clear visual indicators for pending tickets
- Real-time countdown timers
- Seamless payment continuation

### 2. **System Integrity**
- Automatic cleanup of expired bookings
- Prevents stale data accumulation
- Maintains database performance

### 3. **Business Logic**
- Enforces 5-minute payment window
- Prevents abuse of pending bookings
- Maintains booking system integrity

## Future Enhancements

### 1. **Notification System**
- Email/SMS reminders for pending payments
- Push notifications for mobile users
- In-app notification center

### 2. **Extended Time Windows**
- Configurable payment timeouts
- Different timeouts for different ticket types
- User preference settings

### 3. **Analytics Dashboard**
- Track payment completion rates
- Monitor pending ticket patterns
- Business intelligence insights

The pending tickets feature provides a robust, user-friendly solution for managing time-sensitive bookings while maintaining system security and performance. 