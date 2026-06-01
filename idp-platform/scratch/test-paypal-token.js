const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      let value = parts.slice(1).join('=').trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  });
}

loadEnv();

async function testCredentials(envName, baseUrl) {
  const authString = `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`;
  const base64Auth = Buffer.from(authString).toString('base64');

  console.log(`\nTesting credentials on PayPal [${envName}] (${baseUrl})...`);
  try {
    const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${base64Auth}`,
      },
      body: 'grant_type=client_credentials',
    });
    
    const data = await res.json();
    if (!res.ok) {
      console.log(`❌ Failed on [${envName}]: ${data.error_description || JSON.stringify(data)}`);
    } else {
      console.log(`✅ SUCCESS on [${envName}]! Token acquired: ${data.access_token.slice(0, 20)}...`);
    }
  } catch (err) {
    console.error(`💥 Network error on [${envName}]:`, err.message);
  }
}

async function run() {
  console.log("PAYPAL_CLIENT_ID:", process.env.PAYPAL_CLIENT_ID);
  console.log("PAYPAL_CLIENT_SECRET:", process.env.PAYPAL_CLIENT_SECRET ? "Exists" : "Undefined");
  
  await testCredentials("SANDBOX", "https://api-m.sandbox.paypal.com");
  await testCredentials("PRODUCTION/LIVE", "https://api-m.paypal.com");
}

run();
