const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Service registry
const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:8001',
  complaint: process.env.COMPLAINT_SERVICE_URL || 'http://localhost:8002',
  discovery: process.env.DISCOVERY_SERVICE_URL || 'http://localhost:8003',
  property: process.env.PROPERTY_SERVICE_URL || 'http://localhost:8004',
  subscription: process.env.SUBSCRIPTION_SERVICE_URL || 'http://localhost:8005',
  tenant: process.env.TENANT_SERVICE_URL || 'http://localhost:8006',
  user: process.env.USER_SERVICE_URL || 'http://localhost:8007',
  razorpay: process.env.RAZORPAY_SERVICE_URL || 'http://localhost:8008',
  whatsapp: process.env.WHATSAPP_SERVICE_URL || 'http://localhost:8009'
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    services: Object.keys(services)
  });
});

// Service discovery endpoint
app.get('/services', (req, res) => {
  res.status(200).json(services);
});

// Route middleware for service proxying
const proxyToService = (serviceName) => {
  return async (req, res) => {
    try {
      const serviceUrl = services[serviceName];
      if (!serviceUrl) {
        return res.status(404).json({ error: `Service ${serviceName} not found` });
      }

      const targetUrl = `${serviceUrl}${req.path}`;
      console.log(`Proxying ${req.method} ${req.path} to ${targetUrl}`);

      const response = await axios({
        method: req.method,
        url: targetUrl,
        data: req.body,
        headers: {
          ...req.headers,
          host: new URL(serviceUrl).host
        },
        params: req.query,
        timeout: 30000
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error(`Error proxying to ${serviceName}:`, error.message);
      
      if (error.response) {
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(503).json({ 
          error: `Service ${serviceName} unavailable`,
          message: error.message 
        });
      }
    }
  };
};

// Route definitions
app.use('/auth', proxyToService('auth'));
app.use('/complaint-service', proxyToService('complaint'));
app.use('/discovery', proxyToService('discovery'));
app.use('/property-service', proxyToService('property'));
app.use('/subscription', proxyToService('subscription'));
app.use('/tenant-service', proxyToService('tenant'));
app.use('/user', proxyToService('user'));
app.use('/payment', proxyToService('razorpay'));
app.use('/whatsapp', proxyToService('whatsapp'));

// Legacy route support (for backward compatibility)
app.use('/owner', proxyToService('user'));
app.use('/agent', proxyToService('discovery'));
app.use('/community', proxyToService('property'));
app.use('/cities', proxyToService('discovery'));
app.use('/paynest', proxyToService('subscription'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Gateway Error:', err);
  res.status(500).json({ 
    error: 'Internal Gateway Error',
    message: err.message 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl 
  });
});

const startServer = async () => {
  try {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 API Gateway running on http://0.0.0.0:${PORT}`);
      console.log('📋 Registered Services:', Object.keys(services));
    });
  } catch (error) {
    console.error('Error starting API Gateway:', error.message);
    process.exit(1);
  }
};

startServer();
