const mysql = require('mysql2/promise');

async function updateRoles() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: '12345',
        database: 'DGBF_LOGIN'
    });

    // Mettre à jour les rôles pour tester
    await conn.execute("UPDATE UTILISATEUR SET role='AGENT_CENTRAL' WHERE email='agent@gmail.com'");
    await conn.execute("UPDATE UTILISATEUR SET role='ANALYSTE_REGIE' WHERE email='regie@gmail.com'");

    console.log('✅ Rôles mis à jour!');

    // Afficher les utilisateurs
    const [users] = await conn.execute('SELECT email, role FROM UTILISATEUR');
    console.log('\n👥 Utilisateurs:');
    users.forEach(u => console.log(`   ${u.email}: ${u.role}`));

    await conn.end();
}

updateRoles().catch(console.error);
