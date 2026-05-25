# IDP Platform Setup Guide

## ⚠️ Important: Action Required

The application is fully built but the development server (`npm run dev`) is currently crashing because the Clerk Authentication keys in the `.env` file are placeholders. Clerk requires valid keys to initialize.

### Step 1: Add Your Real API Keys
Open the `.env` file in the root of the project and replace the following placeholder keys with your real ones:

1. **Clerk Auth (Required immediately to run the app)**
   - Create a project at [clerk.com](https://clerk.com/)
   - Get the Publishable Key and Secret Key for the "Next.js" environment
   - Update `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`

2. **Razorpay & PayPal (Required for payments)**
   - Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`
   - Update `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`

3. **AWS (Required for Document Uploads, Emails, and PDFs)**
   - Ensure the S3 bucket exists: `idp-platform-storage`
   - Update `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`

### Step 2: Run the Development Server
Once the Clerk keys are added, restart the development server:
```bash
npm run dev
```

### Prompt 2 Completion Status
The following features from Prompt 2 have been fully implemented:
- ✅ Multi-step application form with Zustand state management
- ✅ Razorpay and PayPal payment integrations (with webhook handling)
- ✅ Direct-to-S3 document uploads with presigned URLs
- ✅ PDF-lib integration for generating the IDP booklet and ID card
- ✅ QR code generation and verification page (`/verify/[id]`)
- ✅ AWS SES integration with 6 HTML email templates
- ✅ Complete user dashboard for tracking applications and downloading PDFs
- ✅ Basic Admin and Partner dashboards

### Next Steps (Prompt 3 & 4)
Proceed to Prompt 3 to build the comprehensive Admin Panel and Partner portal.
