exports.handler = async function(event) {
    // Handle preflight CORS
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            body: ''
        };
    }

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const { email, otp } = JSON.parse(event.body);

        const RESEND_API_KEY = process.env.RESEND_API_KEY;

        if (!RESEND_API_KEY) {
            return {
                statusCode: 500,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ error: 'RESEND_API_KEY not set in environment variables' })
            };
        }

        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${RESEND_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: 'Luxe Beauty <onboarding@resend.dev>',
                to: [email],
                subject: 'Your Luxe Beauty Verification Code',
                html: `
                    <div style="font-family:sans-serif;max-width:400px;margin:0 auto;padding:30px;">
                        <h2 style="color:#d4a574;text-align:center;">LUXE BEAUTY</h2>
                        <p>Your verification code is:</p>
                        <div style="font-size:42px;font-weight:bold;letter-spacing:12px;
                                    text-align:center;background:#f9f9f9;padding:20px;
                                    border-radius:8px;color:#333;margin:20px 0;">
                            ${otp}
                        </div>
                        <p style="color:#666;font-size:13px;">Expires in 1 hour. Do not share this code.</p>
                    </div>
                `
            })
        });

        const data = await res.json();

        return {
            statusCode: res.ok ? 200 : 400,
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify(data)
        };

    } catch (err) {
        return {
            statusCode: 500,
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: err.message })
        };
    }
};