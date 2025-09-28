const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
    try {
        console.log('🔧 Setting up Restaurant Management System...');
        
        // Connect to MySQL (without database selection)
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'restaurant_user',
            password: process.env.DB_PASSWORD || 'StrongP@ssw0rd'
        });
        
        console.log('✅ Connected to MySQL server');
        
        // Create database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'restaurant_db'}`);
        console.log(`✅ Database '${process.env.DB_NAME || 'restaurant_db'}' created/verified`);
        
        await connection.end();
        
        console.log('🎉 Setup completed successfully!');
        console.log('💡 Run "npm start" or "npm run dev" to start the application');
        
    } catch (error) {
        console.error('❌ Setup failed:', error.message);
        console.log('\n📋 Troubleshooting:');
        console.log('1. Make sure MySQL is running');
        console.log('2. Check your .env file credentials');
        console.log('3. Ensure your MySQL user has CREATE DATABASE permissions');
        process.exit(1);
    }
}

setupDatabase();

