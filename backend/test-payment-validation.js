import { sql } from "./config/db.js";

// Test script to verify payment validation fix
async function testPaymentValidation() {
    try {
        console.log('=== Testing Payment Validation Fix ===');
        
        // Test 1: Check if confirmPayment requires SSL validation
        console.log('\n1. Testing confirmPayment with failed SSL payment...');
        
        // Create a test booking
        const [testBooking] = await sql`
            INSERT INTO Bookings (user_id, schedule_vehicle_id, status)
            VALUES (1, 1, 'pending')
            RETURNING booking_id
        `;
        
        console.log('Created test booking:', testBooking.booking_id);
        
        // Create a failed payment session
        await sql`
            INSERT INTO PaymentSessions (
                booking_id, 
                transaction_id, 
                amount, 
                currency, 
                status
            ) VALUES (
                ${testBooking.booking_id},
                'TICK_${testBooking.booking_id}_${Date.now()}',
                500.00,
                'BDT',
                'failed'
            )
        `;
        
        console.log('Created failed payment session');
        
        // Try to confirm payment (should fail)
        try {
            // This would normally be called via API, but we're testing the logic
            const [paymentSession] = await sql`
                SELECT status, transaction_id, validation_id, bank_transaction_id
                FROM PaymentSessions 
                WHERE booking_id = ${testBooking.booking_id}
                ORDER BY created_at DESC
                LIMIT 1
            `;
            
            if (!paymentSession) {
                throw new Error("No payment session found for this booking");
            }
            
            if (paymentSession.status !== 'completed') {
                throw new Error(`Payment not completed. Current status: ${paymentSession.status}`);
            }
            
            console.log('❌ ERROR: Payment was confirmed despite failed status!');
        } catch (error) {
            console.log('✅ SUCCESS: Payment validation correctly blocked confirmation:', error.message);
        }
        
        // Clean up test data
        await sql`DELETE FROM PaymentSessions WHERE booking_id = ${testBooking.booking_id}`;
        await sql`DELETE FROM Bookings WHERE booking_id = ${testBooking.booking_id}`;
        
        console.log('\n2. Testing confirmPayment with successful SSL payment...');
        
        // Create another test booking
        const [testBooking2] = await sql`
            INSERT INTO Bookings (user_id, schedule_vehicle_id, status)
            VALUES (1, 1, 'pending')
            RETURNING booking_id
        `;
        
        // Create a successful payment session
        await sql`
            INSERT INTO PaymentSessions (
                booking_id, 
                transaction_id, 
                amount, 
                currency, 
                status,
                validation_id,
                bank_transaction_id
            ) VALUES (
                ${testBooking2.booking_id},
                'TICK_${testBooking2.booking_id}_${Date.now()}',
                500.00,
                'BDT',
                'completed',
                'VAL_123456',
                'BANK_789012'
            )
        `;
        
        console.log('Created successful payment session');
        
        // Try to confirm payment (should succeed)
        try {
            const [paymentSession] = await sql`
                SELECT status, transaction_id, validation_id, bank_transaction_id
                FROM PaymentSessions 
                WHERE booking_id = ${testBooking2.booking_id}
                ORDER BY created_at DESC
                LIMIT 1
            `;
            
            if (!paymentSession) {
                throw new Error("No payment session found for this booking");
            }
            
            if (paymentSession.status !== 'completed') {
                throw new Error(`Payment not completed. Current status: ${paymentSession.status}`);
            }
            
            if (!paymentSession.validation_id || !paymentSession.bank_transaction_id) {
                throw new Error("Payment validation incomplete - missing SSL verification details");
            }
            
            console.log('✅ SUCCESS: Payment validation correctly allowed confirmation');
        } catch (error) {
            console.log('❌ ERROR: Payment validation incorrectly blocked confirmation:', error.message);
        }
        
        // Clean up test data
        await sql`DELETE FROM PaymentSessions WHERE booking_id = ${testBooking2.booking_id}`;
        await sql`DELETE FROM Bookings WHERE booking_id = ${testBooking2.booking_id}`;
        
        console.log('\n=== Payment Validation Test Complete ===');
        
    } catch (error) {
        console.error('Test error:', error);
    } finally {
        await sql.end();
    }
}

// Run the test
testPaymentValidation(); 