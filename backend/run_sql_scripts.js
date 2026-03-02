const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runSQLScripts() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: '12345',
        database: 'budget_projection',
        multipleStatements: true
    });

    console.log('✅ Connexion à budget_projection réussie');

    // Script 1: budget_projection.sql (structure)
    const scriptPath1 = path.join(__dirname, '..', 'budget_projection', 'scripts', 'budget_projection.sql');
    console.log(`📂 Lecture de ${scriptPath1}...`);
    const sql1 = fs.readFileSync(scriptPath1, 'utf8');

    try {
        await connection.query(sql1);
        console.log('✅ Script budget_projection.sql exécuté');
    } catch (error) {
        console.error('❌ Erreur budget_projection.sql:', error.message);
    }

    // Script 2: data_local.sql (données)
    const scriptPath2 = path.join(__dirname, '..', 'budget_projection', 'scripts', 'data_local.sql');
    console.log(`📂 Lecture de ${scriptPath2}...`);
    const sql2 = fs.readFileSync(scriptPath2, 'utf8');

    try {
        await connection.query(sql2);
        console.log('✅ Script data_local.sql exécuté');
    } catch (error) {
        console.error('❌ Erreur data_local.sql:', error.message);
    }

    // Vérification
    const [tables] = await connection.query('SHOW TABLES');
    console.log('\n📋 Tables créées:');
    tables.forEach(t => console.log(`   - ${Object.values(t)[0]}`));

    await connection.end();
    console.log('\n🏁 Scripts SQL terminés');
}

runSQLScripts().catch(console.error);
