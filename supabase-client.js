// supabase-client.js
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://smhkpjfumkeerrofdzbl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNtaGtwamZ1bWtlZXJyb2ZkemJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2Mzc1MzksImV4cCI6MjA5MzIxMzUzOX0.sJGAeMlQp-oLkUCJPhigig9ZRItsf9OlJo-RMbqlYMw'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Expose on window so non-module scripts can use window.supabase
window.supabase = supabase

// ── Send OTP via Netlify function (avoids CORS) ──
window.sendOtpEmail = async function(toEmail, otpCode) {
    try {
        const res = await fetch('/.netlify/functions/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: toEmail, otp: otpCode })
        })
        const data = await res.json()
        return { success: res.ok, data }
    } catch(err) {
        return { success: false, error: err.message }
    }
}