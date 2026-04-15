require('dotenv').config();
require('./models/PlacementUpdate'); // register schema
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Placement System API is running.' });
});

// Routes (will be added phase by phase)
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/students',    require('./routes/student'));
app.use('/api/companies',   require('./routes/company'));
app.use('/api/jobs',        require('./routes/job'));
app.use('/api/applications',require('./routes/application'));
app.use('/api/interviews',  require('./routes/interview'));
app.use('/api/offers',      require('./routes/offer'));
app.use('/api/queries',     require('./routes/query'));
app.use('/api/reports',     require('./routes/placementReport'));
app.use('/api/admin',       require('./routes/admin'));
app.use('/api/coordinator', require('./routes/coordinator'));

// Global error handler — must be last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
