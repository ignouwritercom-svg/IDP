import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/ses';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, inquiryType, countryOfLicense, message } = body;

    if (!firstName || !email || !message) {
      return NextResponse.json(
        { error: 'Missing required fields (firstName, email, message)' },
        { status: 400 }
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'info@drivinginternationalassociation.com';
    const subject = `New Contact Form Inquiry: ${inquiryType || 'General Enquiry'}`;

    const htmlContent = `
      <div style="font-family: sans-serif; padding: 20px; color: #0f172a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #fff;">
        <h2 style="color: #0033CC; font-family: 'Sora', sans-serif; border-bottom: 2px solid #e8eeff; padding-bottom: 10px; margin-top: 0;">
          New Contact Enquiry Received
        </h2>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #64748b; width: 150px;">Name:</td>
            <td style="padding: 8px 0; color: #0f172a;">${firstName} ${lastName || ''}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #64748b;">Email Address:</td>
            <td style="padding: 8px 0; color: #0f172a;"><a href="mailto:${email}" style="color: #0033CC; text-decoration: none;">${email}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #64748b;">Phone Number:</td>
            <td style="padding: 8px 0; color: #0f172a;"><a href="tel:${phone}" style="color: #0f172a; text-decoration: none;">${phone || 'Not Provided'}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #64748b;">Inquiry Type:</td>
            <td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${inquiryType || 'General'}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #64748b;">Country of License:</td>
            <td style="padding: 8px 0; color: #0f172a;">${countryOfLicense || 'Not Provided'}</td>
          </tr>
        </table>
        
        <div style="margin-top: 20px; padding: 15px; background-color: #f8fafc; border-left: 4px solid #0033CC; border-radius: 4px;">
          <h4 style="margin: 0 0 8px 0; color: #001A66; font-size: 14px;">Message:</h4>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
        
        <p style="font-size: 11px; color: #94a3b8; margin-top: 25px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px;">
          Submitted via Contact Us Form on ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' })} ICT.
        </p>
      </div>
    `;

    await sendEmail(adminEmail, subject, htmlContent);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error handling contact form submission:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
