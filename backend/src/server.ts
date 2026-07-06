import dotenv from 'dotenv';
import app from './app';
import connectDB from './config/database';

dotenv.config();

// Validate required environment variables
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI'];
const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);
if (missingVars.length > 0) {
  console.warn(`⚠ Missing environment variables: ${missingVars.join(', ')}`);
  console.warn('  Set these in your Render dashboard under Environment Variables.');
  console.warn(`  See backend/.env.example for all required variables.`);
}

// Connect to database (does not block server startup — retries in background)
connectDB().then(() => {
  console.log('Database initialization complete.');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`📚 API documentation available at http://localhost:${PORT}/api-docs`);
  console.log(`❤️  Health check: http://localhost:${PORT}/api/health\n`);
});
