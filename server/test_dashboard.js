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
    console.log('Login response:', loginResponse);
    
    if (loginResponse.success && loginResponse.token) {
      const token = loginResponse.token;
      
      // Test dashboard endpoint
      const dashboardOptions = {
        hostname: 'localhost',
        port: 3001,
        path: '/api/dashboard/stats',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const dashboardReq = http.request(dashboardOptions, (dashboardRes) => {
        let dashboardData = '';

        dashboardRes.on('data', (chunk) => {
          dashboardData += chunk;
        });

        dashboardRes.on('end', () => {
          console.log('\nDashboard response:', dashboardData);
          process.exit(0);
        });
      });

      dashboardReq.on('error', (err) => {
        console.error('Dashboard request error:', err.message);
        process.exit(1);
      });

      dashboardReq.end();
    } else {
      console.log('Login failed');
      process.exit(1);
    }
  });
});

loginReq.on('error', (err) => {
  console.error('Login request error:', err.message);
  process.exit(1);
});

loginReq.write(loginData);
loginReq.end();