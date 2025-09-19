// Run both person endpoints with an API token taken from the environment.
// Usage (PowerShell):
// $env:API_TOKEN = "ey..."; $env:BASE_URL = "http://localhost:3000"; node .\scripts\runPersonEndpoints.js "garcia sierv"

const fetch = global.fetch || require('node-fetch');

async function callEndpoint(url, headers) {
  const res = await fetch(url, { headers });
  const body = await res.text();
  let json;
  try { json = JSON.parse(body); } catch (e) { json = body; }
  return { status: res.status, body: json };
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
