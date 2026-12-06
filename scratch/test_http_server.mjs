import http from 'http';
import { spawn } from 'child_process';

const TEST_PORT = '3199';
const srv = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, PORT: TEST_PORT }
});

let srvErr = '';
srv.stdout.on('data', (d) => console.log('SRV:', d.toString().trim()));
srv.stderr.on('data', (d) => {
  const txt = d.toString().trim();
  srvErr += txt + '\n';
  console.error('SRV ERR:', txt);
});

await new Promise(r => setTimeout(r, 1500));

http.get(`http://127.0.0.1:${TEST_PORT}/js/views/aiOutputStudio.js`, (res) => {
  console.log('HTTP Status:', res.statusCode);
  console.log('Content-Type:', res.headers['content-type']);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Downloaded length:', data.length);
    srv.kill();
    if (res.statusCode !== 200 || srvErr) process.exit(1);
    process.exit(0);
  });
}).on('error', (err) => {
  console.error('Fetch error:', err);
  srv.kill();
  process.exit(1);
});
