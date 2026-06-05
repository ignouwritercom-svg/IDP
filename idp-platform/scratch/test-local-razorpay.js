async function runTest() {
  try {
    // 1. Create order
    console.log('Creating Razorpay order locally...');
    const createRes = await fetch('http://localhost:3000/api/payments/razorpay/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productType: 'DIGITAL',
        validity: 1,
        currency: 'USD',
        discountAmount: 0,
      }),
    });
    
    if (!createRes.ok) {
      const err = await createRes.text();
      console.error('❌ Create order failed:', err);
      return;
    }

    const orderData = await createRes.json();
    console.log('✅ Order created successfully:', orderData);

    // 2. Try to verify order (simulate signature verification)
    console.log('Simulating Razorpay signature verification...');
    
    // We will generate a mock signature that will fail verification, 
    // but we want to see if the server responds with a validation error or signature error.
    const verifyRes = await fetch('http://localhost:3000/api/payments/razorpay/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_payment_id: 'pay_mock123456',
        razorpay_order_id: orderData.orderId,
        razorpay_signature: 'invalid_signature_mock',
        applicationData: {
          productType: 'DIGITAL',
          validity: 1,
          fullName: 'Test User',
          email: 'testuser@example.com',
          phone: '+1234567890',
          dob: '1990-01-01',
          country: 'United States',
          address: '123 Test St',
          destinationCountry: 'Canada',
          licenseNumber: 'DL-987654321',
          gender: 'MALE',
          countryOfBirth: 'United States',
          countryOfResidence: 'United States',
          licenseClass: 'B',
          parentName: 'Parent User',
          currency: 'USD',
          baseAmount: 32,
          finalAmount: 32,
          discountAmount: 0,
        }
      }),
    });

    const verifyData = await verifyRes.json();
    console.log('Verify response code:', verifyRes.status);
    console.log('Verify response body:', verifyData);

  } catch (err) {
    console.error('Test run failed:', err);
  }
}

runTest();
