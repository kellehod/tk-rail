const { execSync, spawn } = require('child_process');
const fs = require('fs');

const uuid = process.env.UUID;
if (!uuid) { console.error('UUID env var is required'); process.exit(1); }
const port = parseInt(process.env.PORT || '8080', 10);

const dir = '/tmp/xray';
if (!fs.existsSync(dir + '/xray')) {
  console.log('downloading xray...');
  execSync('wget -qO /tmp/xray.zip https://github.com/XTLS/Xray-core/releases/latest/download/Xray-linux-64.zip', { stdio: 'inherit' });
  execSync('mkdir -p /tmp/xray && unzip -o /tmp/xray.zip -d /tmp/xray && chmod +x /tmp/xray/xray', { stdio: 'inherit' });
}

const config = {
  log: { loglevel: 'warning' },
  inbounds: [{
    listen: '0.0.0.0',
    port: port,
    protocol: 'vless',
    settings: { clients: [{ id: uuid }], decryption: 'none' },
    streamSettings: { network: 'ws', wsSettings: { path: '/tk-rail' } }
  }],
  outbounds: [{ protocol: 'freedom' }]
};
fs.writeFileSync('/tmp/xray/config.json', JSON.stringify(config));
console.log('starting xray on port ' + port);
const p = spawn('/tmp/xray/xray', ['run', '-config', '/tmp/xray/config.json'], { stdio: 'inherit' });
p.on('exit', (code) => { console.log('xray exited ' + code); process.exit(code || 1); });
