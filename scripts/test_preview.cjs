const http = require('http');
const { spawn } = require('child_process');

const preview = spawn('npx.cmd', ['vite', 'preview', '--port', '4173'], { shell: true });

preview.stdout.on('data', d => console.log('[PREVIEW]', d.toString().trim()));
preview.stderr.on('data', d => console.error('[PREVIEW ERR]', d.toString().trim()));

setTimeout(() => {
  http.get('http://127.0.0.1:4173/', (res) => {
    console.log('[PROD PREVIEW /]: Status', res.statusCode);
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => {
      console.log('Index contains root div:', body.includes('<div id="root"></div>'));
      preview.kill();
      process.exit(0);
    });
  }).on('error', err => {
    console.error('Preview error:', err.message);
    preview.kill();
    process.exit(1);
  });
}, 3000);
