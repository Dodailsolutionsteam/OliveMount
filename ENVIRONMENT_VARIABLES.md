# ENVIRONMENT VARIABLES

Create `.env.local` (never commit secrets to Git). All integrations degrade gracefully to modular sandbox adapters when optional keys are omitted.

```env
# --- Core Application ---
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME="Olivemount Global School"
AUTH_SESSION_SECRET=replace-with-64-char-random-hex

# --- Supabase (PostgreSQL, Auth, Storage) ---
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# --- Analytics & Maps ---
NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX
NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL=

# --- WhatsApp Business API (Meta Cloud API) ---
WHATSAPP_API_URL=https://graph.facebook.com/v20.0
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=

# --- Email (SMTP / Resend) ---
EMAIL_PROVIDER=console # console | resend | smtp
RESEND_API_KEY=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="Olivemount Global School <admissions@olivemountglobalschool.com>"

# --- SMS / OTP ---
SMS_PROVIDER=console # console | msg91 | twilio
SMS_API_KEY=
SMS_SENDER_ID=OLVMNT

# --- Payment Gateway (Razorpay) ---
PAYMENT_PROVIDER=mock # mock | razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# --- Web Push Notifications (VAPID) ---
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:admin@olivemountglobalschool.com
```
