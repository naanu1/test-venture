const https = require('https');

console.log("Testing Supabase connection using raw HTTPS...");

const req = https.get('https://lknizraehuzqjfoimxjk.supabase.co/rest/v1/', {
  timeout: 5000,
}, (res) => {
  console.log('STATUS:', res.statusCode);
  res.on('data', (d) => process.stdout.write(d));
});

req.on('error', (e) => {
  console.error('HTTPS ERROR:', e.message);
});

req.on('timeout', () => {
  console.error('HTTPS TIMEOUT!');
  req.destroy();
});
