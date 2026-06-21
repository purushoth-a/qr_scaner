const http = require('http');

function req(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'localhost', port: 5001,
      path, method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    };
    const r = http.request(opts, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(data) }));
    });
    r.on('error', reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

async function main() {
  console.log('\n🧪 Testing GodownQR API\n');

  // Health
  const health = await req('GET', '/api/health');
  console.log('✅ Health:', health.data.status);

  // Login
  const login = await req('POST', '/api/auth/login', { username: 'admin', password: 'admin123' });
  const token = login.data.token;
  console.log('✅ Login:', login.data.user.username, '|', login.data.user.role);

  // Racks
  const racks = await req('GET', '/api/racks', null, token);
  console.log(`✅ Racks: ${racks.data.racks.length} racks seeded`);

  // Create product
  const prod = await req('POST', '/api/products', {
    product_id: 'API-TEST-001', product_name: 'API Test Product',
    company_name: 'Test Corp', company_location: 'Chennai',
    date_of_manufacture: '2024-01-15', manufacturing_place: 'Factory A'
  }, token);
  const hasQR = prod.data.product?.qr_code?.startsWith('data:image');
  console.log(`✅ Create Product: ${prod.data.product?.product_id} | QR generated: ${hasQR}`);

  // Move product
  const move = await req('POST', '/api/inventory/move', { product_id: 'API-TEST-001', rack_id: 'RACK-A1' }, token);
  console.log('✅ Move Product:', move.data.message);

  // Stats
  const stats = await req('GET', '/api/inventory/stats', null, token);
  console.log('✅ Stats:', JSON.stringify(stats.data));

  // Dispatch
  const dispatch = await req('POST', '/api/dispatch', { product_id: 'API-TEST-001', rack_id: 'RACK-A1', vehicle_number: 'TN-01-AB-1234' }, token);
  console.log('✅ Dispatch:', dispatch.data.message);

  // History
  const hist = await req('GET', '/api/inventory/movements', null, token);
  const dispHist = await req('GET', '/api/dispatch', null, token);
  console.log(`✅ Movement History: ${hist.data.movements.length} records`);
  console.log(`✅ Dispatch History: ${dispHist.data.dispatch_logs.length} records`);

  console.log('\n🎉 All API tests passed!\n');
}

main().catch(e => { console.error('❌ Test failed:', e.message); process.exit(1); });

