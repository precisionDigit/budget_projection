const mysql = require('mysql2/promise');

async function checkAndFixRoles() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: '12345',
        database: 'DGBF_LOGIN'
    });

    console.log('✅ Connexion à DGBF_LOGIN réussie');

    // Vérifier la structure de la table
    console.log('\n📋 Structure de la table UTILISATEUR:');
    const [columns] = await connection.execute('DESCRIBE UTILISATEUR');
    columns.forEach(col => {
        console.log(`   ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : ''} ${col.Default ? `DEFAULT ${col.Default}` : ''}`);
    });

    // Vérifier si la colonne role existe
    const hasRoleColumn = columns.some(col => col.Field === 'role');

    if (!hasRoleColumn) {
        console.log('\n⚠️ La colonne "role" n\'existe pas! Ajout en cours...');
        await connection.execute(`
            ALTER TABLE UTILISATEUR ADD COLUMN role ENUM('ADMINISTRATEUR', 'AGENT_CENTRAL', 'ANALYSTE_REGIE') NOT NULL DEFAULT 'ADMINISTRATEUR'
        `);
        console.log('✅ Colonne role ajoutée!');
    } else {
        console.log('\n✅ La colonne "role" existe déjà');
    }

    // Afficher tous les utilisateurs avec leurs rôles
    console.log('\n👥 Utilisateurs actuels:');
    const [users] = await connection.execute('SELECT id, email, role FROM UTILISATEUR');
    users.forEach(user => {
        console.log(`   ${user.email}: ${user.role || 'NULL (sera ADMINISTRATEUR par défaut)'}`);
    });

    // Mettre à jour les utilisateurs sans rôle
    const [result] = await connection.execute(`
        UPDATE UTILISATEUR SET role = 'ADMINISTRATEUR' WHERE role IS NULL
    `);
    if (result.affectedRows > 0) {
        console.log(`\n✅ ${result.affectedRows} utilisateur(s) mis à jour avec le rôle ADMINISTRATEUR`);
    }

    await connection.end();
    console.log('\n🏁 Script terminé');
}

checkAndFixRoles().catch(console.error);
