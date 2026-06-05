const KEY_ID = 'rzp_test_SvYYlEJW45WgTV';
const KEY_SECRET = 'U43kKiA4hxgJQDbpeLe1Uksi';

async function testRazorpay() {
  const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64');
  try {
    const res = await fetch('https://api.razorpay.com/v1/orders?count=1', {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });
    const data = await res.json();
    if (res.ok) {
      console.log('✅ Success! Razorpay API authenticated successfully.');
      console.log('Orders found:', data.items?.length);
    } else {
      console.error('❌ Failed to authenticate with Razorpay API:', data);
    }
  } catch (err) {
    console.error('❌ Network error during Razorpay test:', err);
  }
}

testRazorpay();
