import { Resend } from 'resend';
import dotenv from 'dotenv';
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = 'onboarding@resend.dev';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'diaofficial101@gmail.com';

async function main() {
  console.log('API Key:', process.env.RESEND_API_KEY);
  console.log('From Email:', FROM_EMAIL);
  console.log('Admin Email:', ADMIN_EMAIL);

  try {
    const response = await resend.emails.send({
      from: `Driving International Association <${FROM_EMAIL}>`,
      to: ADMIN_EMAIL.split(',').map(e => e.trim()),
      subject: 'Test Email from IDP Platform',
      html: '<h1>It works!</h1><p>This is a test notification from onboarding@resend.dev.</p>',
    });
    console.log('Resend Response:', response);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

main();
