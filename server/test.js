const http = require('http');

const data = JSON.stringify({
  schema: 'A,B,C,D,E',
  fds: 'A->BC\nCD->E\nB->D\nE->A'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/normalize/full',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log(body));
});

req.on('error', e => console.error(e));
req.write(data);
req.end();
