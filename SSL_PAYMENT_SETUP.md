# SSL ecommerce Sandbox API Integration Setup

This guide explains how to set up SSL ecommerce sandbox API for payment gateway integration in your TickTicki application.

## Overview

SSL ecommerce is a popular payment gateway in Bangladesh that provides secure payment processing for e-commerce applications. The sandbox environment allows you to test payment flows without processing real transactions.

## Benefits of SSL ecommerce Integration

1. **Real Payment Processing**: Replace mock payments with actual payment gateway
2. **Multiple Payment Methods**: Support for cards, mobile banking, and other payment options
3. **Security**: SSL ensures encrypted payment data transmission
4. **Compliance**: Meets PCI DSS requirements for payment processing
5. **User Trust**: Real payment processing builds user confidence
6. **Testing**: Sandbox environment allows safe testing before production

## Setup Instructions

### 1. SSL ecommerce Account Setup

1. **Register for SSL ecommerce Account**:
   - Visit [SSL ecommerce](https://developer.sslcommerz.com/)
   - Sign up for a developer account
   - Complete the registration process

2. **Get Sandbox Credentials**:
   - Log in to your SSL ecommerce dashboard
   - Navigate to the sandbox/test environment
   - Note down your Store ID and Store Password

### 2. Environment Configuration

Add these environment variables to your `.env` file:

```env
# SSL ecommerce Sandbox API Configuration
SSL_API_URL=https://sandbox.sslcommerz.com
SSL_STORE_ID=your-ssl-store-id
SSL_STORE_PASSWORD=your-ssl-store-password

# Backend URL for payment callbacks
BACKEND_URL=http://localhost:3000

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3001
```

### 3. Database Schema Updates

The following new table has been added to track payment sessions:

```sql
-- SSL Payment Sessions
CREATE TABLE PaymentSessions (
    session_id SERIAL PRIMARY KEY,
    booking_id INT NOT NULL,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
    currency VARCHAR(3) DEFAULT 'BDT',
    session_data JSONB,
    status VARCHAR(20) NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'completed', 'failed', 'cancelled')),
    validation_id VARCHAR(100),
    bank_transaction_id VARCHAR(100),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);
```

### 4. API Endpoints

The following new API endpoints have been added:

#### Initialize Payment
```
POST /api/payments/initialize
```
- Initializes payment with SSL ecommerce
- Returns payment gateway URL
- Requires authentication

#### Payment Success Callback
```
POST /api/payments/success
```
- Handles successful payment completion
- Updates booking and payment status
- Called by SSL ecommerce

#### Payment Failure Callback
```
POST /api/payments/fail
```
- Handles failed payment attempts
- Cancels booking and cleans up
- Called by SSL ecommerce

#### Payment Status Check
```
GET /api/payments/status/:bookingId
```
- Returns current payment status
- Requires authentication

### 5. Frontend Integration

The new `PaymentGateway` component handles:
- Payment initialization
- Opening SSL payment window
- Status monitoring
- Success/failure handling

## Testing the Integration

### 1. Sandbox Test Cards

Use these test card numbers for testing:

**Visa Card**:
- Number: 4111111111111111
- Expiry: Any future date
- CVV: Any 3 digits

**MasterCard**:
- Number: 5555555555554444
- Expiry: Any future date
- CVV: Any 3 digits

### 2. Test Flow

1. **Create Booking**: Select seats and create a booking
2. **Initialize Payment**: Click "Proceed to Payment"
3. **SSL Gateway**: Payment window opens with SSL interface
4. **Test Payment**: Use sandbox test cards
5. **Verify**: Check booking status and payment records

### 3. Testing Different Scenarios

- **Successful Payment**: Complete payment with valid test card
- **Failed Payment**: Use invalid card details
- **Cancelled Payment**: Close payment window without completing
- **Timeout**: Let payment timeout (5 minutes)

## Production Deployment

### 1. Switch to Production

When ready for production:

1. **Update Environment Variables**:
   ```env
   SSL_API_URL=https://securepay.sslcommerz.com
   SSL_STORE_ID=your-production-store-id
   SSL_STORE_PASSWORD=your-production-store-password
   NODE_ENV=production
   ```

2. **Update Callback URLs**:
   - Success URL: `https://yourdomain.com/payment/success`
   - Fail URL: `https://yourdomain.com/payment/fail`
   - Cancel URL: `https://yourdomain.com/payment/cancel`
   - IPN URL: `https://yourdomain.com/api/payments/ipn`

### 2. Security Considerations

- **HTTPS**: Ensure all communication uses HTTPS
- **Environment Variables**: Keep credentials secure
- **Input Validation**: Validate all payment data
- **Error Handling**: Implement proper error handling
- **Logging**: Log payment events for debugging

## Troubleshooting

### Common Issues

1. **Payment Initialization Fails**:
   - Check SSL credentials
   - Verify API URL
   - Check network connectivity

2. **Callback Not Working**:
   - Verify callback URLs
   - Check server accessibility
   - Review SSL configuration

3. **Payment Status Not Updating**:
   - Check IPN configuration
   - Verify database connections
   - Review error logs

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
DEBUG=ssl-payment:*
```

## API Documentation

For detailed SSL ecommerce API documentation, visit:
- [SSL ecommerce Developer Portal](https://developer.sslcommerz.com/)
- [API Reference](https://developer.sslcommerz.com/doc/v4/)
- [Sandbox Testing Guide](https://developer.sslcommerz.com/doc/v4/#sandbox)

## Support

For SSL ecommerce support:
- Email: support@sslcommerz.com
- Phone: +880 2 55001314
- Documentation: https://developer.sslcommerz.com/

## Migration from Mock Payments

The integration replaces the mock payment system with real SSL ecommerce processing:

### Before (Mock):
- Simple "Complete Payment" button
- No real payment processing
- Immediate booking confirmation

### After (SSL ecommerce):
- Real payment gateway integration
- Secure payment processing
- Multiple payment methods
- Proper payment validation
- Transaction tracking

This provides a much more professional and secure payment experience for your users. 