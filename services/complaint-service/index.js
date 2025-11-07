
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const { dbConnection } = require('./config/db'); 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

const startServer = async () => {
  try {
    // Step 1: DB connection
    const dbConnected = await dbConnection();
    if (!dbConnected) {
      console.error('Failed to connect to database.');
      process.exit(1);
    }
    console.log(`✅ Database connected for ${process.env.SERVICE_NAME || 'service'}`);

    // Health check endpoint
    app.get('/health', (req, res) => {
      res.status(200).json({ 
        status: 'OK', 
        service: 'complaint-service', 
        timestamp: new Date().toISOString() 
      });
    });

    // Step 2: Routes
    const complaintRoutes =  require('./routes/complaint')

    app.use('/complaint-service', complaintRoutes); 
    // Step 3: Launch Server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 ${process.env.SERVICE_NAME || 'Service'} running at http://0.0.0.0:${PORT}`);
    });

    // Step 4: Optional setups
    // require('./nodecron/index');
    // await ensurecomplaintCodesExist();

  } catch (error) {
    console.error('Error starting service:', error.message);
    process.exit(1);
  }
};

startServer();