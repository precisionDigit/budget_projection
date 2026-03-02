const mysql = require('mysql2/promise');

async function setupBudgetProjectionDB() {
    // Connexion sans database pour créer la BDD
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: '12345'
    });

    console.log('✅ Connexion MySQL réussie');

    // Créer la base de données
    await connection.execute('CREATE DATABASE IF NOT EXISTS budget_projection');
    console.log('✅ Base de données budget_projection créée');

    await connection.end();
    console.log('✅ Setup terminé');
}

setupBudgetProjectionDB().catch(console.error);
