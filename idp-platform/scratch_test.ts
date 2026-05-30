import dotenv from 'dotenv';
import path from 'path';
import Razorpay from 'razorpay';

// Load .env
dotenv.config({ path: path.join(__dirname, '.env') });

const key_id = process.env.RAZORPAY_KEY_ID;
const key_secret = process.env.RAZORPAY_KEY_SECRET;

console.log('Testing Razorpay with keys:');
console.log('Key ID:', key_id);
console.log('Key Secret length:', key_secret ? key_secret.length : 0);

if (!key_id || !key_secret) {
  console.error('Missing Razorpay keys in environment');
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id,
  key_secret,
});

async function run() {
  try {
    console.log('Attempting to create order for $32 USD...');
    const order = await razorpay.orders.create({
      amount: 32 * 100, // $32.00
      currency: 'USD',
      receipt: `test-receipt-${Date.now()}`,
    });
    console.log('Success! Order created:', order);
  } catch (err: any) {
    console.error('Error creating order:');
    console.error(err);
  }
}

run();
