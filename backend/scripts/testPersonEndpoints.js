// Simple test script to call both endpoints with an Authorization token from env var
// Usage (PowerShell):
// $env:API_TOKEN = "ey..."; node scripts/testPersonEndpoints.js
// The script accepts optional command-line args: node scripts/testPersonEndpoints.js "garcia sierv"

const fetch = global.fetch || require('node-fetch');

async function callEndpoint(url, headers) {
  const res = await fetch(url, { headers });
  const text = await res.text();
  try { return { status: res.status, body: JSON.parse(text) }; } catch (e) { return { status: res.status, body: text }; }
}

(async () => {
  const token = process.env.API_TOKEN;
  if (!token) {
    console.error('API_TOKEN environment variable not set. In PowerShell: $env:API_TOKEN = "<token>"');
    process.exit(1);
  }

  const search = process.argv[2] || 'garcia sierv';
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const headers = {
    'Accept': 'application/json',
    'Authorization': token.startsWith('Bearer ') ? token : `Bearer ${token}`
  };

  try {
    console.log('--- CALLING /api/persons/without-account');
    const noAcc = await callEndpoint(`${baseUrl}/api/persons/without-account?search=${encodeURIComponent(search)}`, headers);
    console.log('status:', noAcc.status);
    console.log('body:', JSON.stringify(noAcc.body, null, 2));

    console.log('\n--- CALLING /api/persons');
    const persons = await callEndpoint(`${baseUrl}/api/persons?search=${encodeURIComponent(search)}`, headers);
    console.log('status:', persons.status);
    console.log('body:', JSON.stringify(persons.body, null, 2));

  } catch (err) {
    console.error('Error calling endpoints:', err);
    process.exit(1);
  }
})();
