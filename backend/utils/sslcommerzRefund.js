// Utility for automated refunds via SSLCommerz Sandbox
import https from 'https';

async function refundSSLCommerz({ transactionId, refundAmount, refundRemarks = 'Admin approved refund' }) {
    return new Promise((resolve, reject) => {
        const params = new URLSearchParams({
            store_id: process.env.SSLC_STORE_ID,
            store_passwd: process.env.SSLC_STORE_PASS,
            refund_amount: refundAmount,
            refund_remarks: refundRemarks,
            bank_tran_id: transactionId,
            v: 1,
            format: 'json'
        });
        const path = `/validator/api/merchantTransIDvalidationAPI.php?${params.toString()}`;

        const options = {
            hostname: 'sandbox.sslcommerz.com',
            path,
            method: 'GET'
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => { body += chunk; });
            res.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    console.error('SSLCommerz refund API raw response:', body);
                    reject(new Error('Failed to parse SSLCommerz response as JSON. Raw response: ' + body));
                }
            });
        });
        req.on('error', reject);
        req.end();
    });
}

export { refundSSLCommerz };
