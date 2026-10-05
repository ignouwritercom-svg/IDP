const fs = require('fs');
const path = require('path');
const Razorpay = require('razorpay');

// Read .env or .env.local
function loadEnv() {
  const envFiles = ['.env', '.env.local'];
  for (const file of envFiles) {
    const fullPath = path.join(__dirname, '..', file);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const idx = trimmed.indexOf('=');
          const key = trimmed.slice(0, idx).trim();
          let val = trimmed.slice(idx + 1).trim();
          if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
          if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
          process.env[key] = val;
        }
      });
    }
  }
}

loadEnv();

async function main() {
  console.log('Using Key ID:', process.env.RAZORPAY_KEY_ID?.slice(0, 8) + '...');
  const rzp = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  try {
    const payment = await rzp.payments.fetch('pay_TkCklxSYJ7Qa4l');
    console.log('Razorpay payment fetch result:', JSON.stringify(payment, null, 2));

    if (payment.order_id) {
      const order = await rzp.orders.fetch(payment.order_id);
      console.log('Razorpay order fetch result:', JSON.stringify(order, null, 2));
    }
  } catch (err) {
    console.error('Error fetching Razorpay payment:', err);
  }
}

main();
