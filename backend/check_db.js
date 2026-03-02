const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: '12345',
    database: 'RECETTE_PROJECTION'
};

async function checkTables() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected to MySQL');

        const [rows] = await connection.execute('SHOW TABLES');
        console.log('📋 Tables in database:');
        rows.forEach(row => {
            console.log(`- ${Object.values(row)[0]}`);
        });

        connection.end();
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
    }
}

checkTables();
