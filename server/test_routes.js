import http from 'http';

const loginData = JSON.stringify({ email: 'admin@sms.com', password: 'password' });

// Login to get token
const loginOptions = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
};

const loginReq = http.request(loginOptions, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    const loginResponse = JSON.parse(data);
    
    if (loginResponse.success && loginResponse.token) {
      const token = loginResponse.token;
      
      // Test different routes
      const routes = [
        '/api/dashboard/stats',
        '/api/users',
        '/api/departments',
        '/api/courses'
      ];

      routes.forEach(route => {
        const options = {
          hostname: 'localhost',
          port: 3001,
          path: route,
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        };

        const req = http.request(options, (routeRes) => {
          let routeData = '';

          routeRes.on('data', (chunk) => {
            routeData += chunk;
          });

          routeRes.on('end', () => {
            console.log(`\n${route}: ${routeRes.statusCode}`);
            if (routeData.length > 100) {
              console.log(routeData.substring(0, 100) + '...');
            } else {
              console.log(routeData);
            }
          });
        });

        req.on('error', (err) => {
          console.error(`${route} error:`, err.message);
        });

        req.end();
      });
    }
  });
});

loginReq.on('error', (err) => {
  console.error('Login request error:', err.message);
  process.exit(1);
});

loginReq.write(loginData);
loginReq.end();