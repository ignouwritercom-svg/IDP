import { getAccessToken } from '../src/lib/paypal';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function testToken() {
  console.log("PAYPAL_CLIENT_ID:", process.env.PAYPAL_CLIENT_ID);
  console.log("PAYPAL_CLIENT_SECRET:", process.env.PAYPAL_CLIENT_SECRET ? "Exists (starts with " + process.env.PAYPAL_CLIENT_SECRET.slice(0, 5) + ")" : "Undefined");
  console.log("PAYPAL_ENV:", process.env.PAYPAL_ENV);

  try {
    const token = await getAccessToken();
    console.log("\n✅ Success! Token acquired:", token.slice(0, 20) + "...");
  } catch (err: any) {
    console.error("\n❌ Failed to get PayPal token:", err.message);
  }
}

testToken();
