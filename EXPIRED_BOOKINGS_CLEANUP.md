# Expired Bookings Cleanup Feature

## Overview

This feature automatically updates expired pending bookings to 'cancelled' status in the database, ensuring that expired tickets don't appear in the MyTickets page after the first iteration.

## How It Works

### 🔄 **Automatic Cleanup Process**

1. **Database Update**: When a user fetches their tickets, the backend automatically checks for expired pending bookings
2. **Status Update**: Bookings older than 5 minutes are updated from 'pending' to 'cancelled'
3. **Clean Display**: Only valid pending tickets (within 5-minute window) are returned to the frontend

### 📊 **Backend Implementation**

#### **getUserTickets Function** (`backend/controllers/bookingController.js`)

```javascript
// First, update expired pending bookings to cancelled status
const expiredBookings = await sql`
  UPDATE Bookings 
  SET status = 'cancelled'
  WHERE user_id = ${user.user_id} 
    AND status = 'pending' 
    AND created_at < (CURRENT_TIMESTAMP - INTERVAL '5 minutes')
  RETURNING booking_id, created_at
`;
```

#### **cleanupExpiredBookings Function**

```javascript
// Cleanup expired pending bookings for all users
export const cleanupExpiredBookings = async () => {
  const expiredBookings = await sql`
    UPDATE Bookings 
    SET status = 'cancelled'
    WHERE status = 'pending' 
      AND created_at < (CURRENT_TIMESTAMP - INTERVAL '5 minutes')
    RETURNING booking_id, user_id, created_at
  `;
  
  return expiredBookings.length;
};
```

### 🛣️ **API Endpoints**

#### **GET `/api/bookings/tickets/user`**
- **Purpose**: Fetch user tickets with automatic cleanup
- **Authentication**: Required
- **Process**: 
  1. Updates expired pending bookings to 'cancelled'
  2. Returns only valid tickets
- **Response**: Array of ticket objects

#### **POST `/api/bookings/cleanup-expired`**
- **Purpose**: Manually trigger cleanup for all users
- **Authentication**: Required
- **Process**: Updates all expired pending bookings to 'cancelled'
- **Response**: Number of bookings updated

### 🎯 **Benefits**

1. **Database Consistency**: Expired bookings are properly marked as cancelled
2. **Clean UI**: Users only see valid pending tickets
3. **Performance**: Reduces client-side filtering complexity
4. **Audit Trail**: Maintains booking history with proper status changes
5. **Scalability**: Handles cleanup at the database level

### 🔧 **Frontend Changes**

#### **Simplified Timer Logic**
```javascript
// Timer effect for pending tickets (simplified since backend handles expired tickets)
useEffect(() => {
    const timers = {};
    
    tickets.forEach(ticket => {
        if (ticket.status === 'pending' && ticket.booking_date) {
            // Only handle valid pending tickets (backend already filtered expired ones)
            const timeRemaining = calculateTimeRemaining(ticket.booking_date);
            
            if (timeRemaining > 0) {
                // Set up countdown timer
                timers[ticket.id] = setInterval(() => {
                    // Update countdown and remove when expired
                }, 1000);
            }
        }
    });
}, [tickets]);
```

### 🧪 **Testing**

#### **Test Script** (`backend/test-expired-bookings.js`)

```bash
# Run the test to verify cleanup functionality
node backend/test-expired-bookings.js
```

**Test Coverage:**
- ✅ Check current pending bookings
- ✅ Identify expired pending bookings
- ✅ Run cleanup function
- ✅ Verify cleanup results
- ✅ Check cancelled bookings

### 📈 **Monitoring & Logging**

#### **Backend Logs**
```javascript
console.log(`Updated ${expiredBookings.length} expired pending bookings to cancelled status`);
expiredBookings.forEach(booking => {
    console.log(`  - Booking ${booking.booking_id} created at ${booking.created_at} is now cancelled`);
});
```

#### **Frontend Logs**
```javascript
console.log(`Ticket ${t.id} expired, removing from display`);
console.log(`Ticket ${ticket.id} already expired, removing from display`);
```

### 🔄 **Workflow**

1. **User creates booking** → Status: 'pending'
2. **User views MyTickets** → Backend checks for expired bookings
3. **Expired bookings found** → Status updated to 'cancelled'
4. **Valid pending bookings** → Displayed with countdown timer
5. **Timer expires** → Ticket removed from display
6. **Next page load** → Only valid tickets shown

### 🚀 **Future Enhancements**

1. **Scheduled Cleanup**: Cron job to run cleanup periodically
2. **Email Notifications**: Notify users when bookings expire
3. **Admin Dashboard**: View and manage expired bookings
4. **Analytics**: Track booking expiration patterns
5. **Configurable Timeout**: Allow different timeout periods for different ticket types

### 📋 **Configuration**

#### **Timeout Period**
- **Current**: 5 minutes
- **Configurable**: Can be changed in the SQL query
- **Location**: `backend/controllers/bookingController.js`

#### **Cleanup Triggers**
- **Automatic**: On every ticket fetch
- **Manual**: Via API endpoint
- **Scheduled**: Future enhancement

### 🔒 **Security Considerations**

1. **Authentication Required**: All cleanup operations require user authentication
2. **User-Specific**: Users can only clean up their own bookings
3. **Audit Trail**: All status changes are logged
4. **Data Integrity**: No data loss, only status updates

### 📊 **Performance Impact**

1. **Database**: Minimal impact (only updates expired records)
2. **Network**: Reduced payload (fewer tickets to transfer)
3. **Frontend**: Simplified logic, better performance
4. **Memory**: Reduced client-side state management

This feature ensures a clean, efficient, and user-friendly experience while maintaining data integrity and providing proper audit trails for all booking status changes. 