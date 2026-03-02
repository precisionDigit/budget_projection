const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3001;
const SALT_ROUNDS = 10;

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
    console.log(`📢 [${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Configuration MySQL - Base principale
const dbConfig = {
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: '12345',
    database: 'RECETTE_PROJECTION'
};

// Configuration MySQL - Base d'authentification
const authDbConfig = {
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: '12345',
    database: 'DGBF_LOGIN'
};

// Pool de connexions - Base principale
let pool;
// Pool de connexions - Base auth
let authPool;

async function initDatabase() {
    try {
        pool = mysql.createPool(dbConfig);
        const connection = await pool.getConnection();
        console.log('✅ Connexion à MySQL (RECETTE_PROJECTION) réussie');
        connection.release();
    } catch (error) {
        console.error('❌ Erreur de connexion MySQL:', error.message);
    }
}

async function initAuthDatabase() {
    try {
        // D'abord se connecter sans database pour créer la BDD si elle n'existe pas
        const tempConnection = await mysql.createConnection({
            host: 'localhost',
            port: 3307,
            user: 'root',
            password: '12345'
        });

        // Créer la base de données si elle n'existe pas
        await tempConnection.execute('CREATE DATABASE IF NOT EXISTS DGBF_LOGIN');
        console.log('✅ Base de données DGBF_LOGIN créée ou existante');
        await tempConnection.end();

        // Maintenant se connecter à la base auth
        authPool = mysql.createPool(authDbConfig);
        const connection = await authPool.getConnection();

        // Créer la table UTILISATEUR si elle n'existe pas
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS UTILISATEUR (
                id VARCHAR(36) PRIMARY KEY,
                nom VARCHAR(100) NOT NULL,
                prenoms VARCHAR(150) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('ADMINISTRATEUR', 'AGENT_CENTRAL', 'ANALYSTE_REGIE') NOT NULL DEFAULT 'ADMINISTRATEUR',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Ajouter la colonne role si elle n'existe pas (pour les tables existantes)
        try {
            await connection.execute(`
                ALTER TABLE UTILISATEUR ADD COLUMN role ENUM('ADMINISTRATEUR', 'AGENT_CENTRAL', 'ANALYSTE_REGIE') NOT NULL DEFAULT 'ADMINISTRATEUR'
            `);
            console.log('✅ Colonne role ajoutée à UTILISATEUR');
        } catch (alterError) {
            // La colonne existe probablement déjà
            if (!alterError.message.includes('Duplicate column')) {
                console.log('ℹ️ Colonne role déjà existante ou erreur:', alterError.message);
            }
        }
        console.log('✅ Table UTILISATEUR créée ou existante');

        connection.release();
        console.log('✅ Connexion à MySQL (DGBF_LOGIN) réussie');
    } catch (error) {
        console.error('❌ Erreur de connexion MySQL Auth:', error.message);
    }
}

// Helper pour les requêtes - Base principale
const query = async (sql, params) => {
    if (!pool) await initDatabase();
    const [rows] = await pool.execute(sql, params);
    return rows;
};

// Helper pour les requêtes - Base auth
const authQuery = async (sql, params) => {
    if (!authPool) await initAuthDatabase();
    const [rows] = await authPool.execute(sql, params);
    return rows;
};

// ==================== ROUTES AUTHENTIFICATION ====================
// Inscription
app.post('/api/auth/register', async (req, res) => {
    try {
        const { nom, prenoms, email, password, role } = req.body;

        // Validation du mot de passe: min 8 caractères, lettres ET chiffres
        if (!password || password.length < 8) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères' });
        }
        if (!/[a-zA-Z]/.test(password)) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins une lettre' });
        }
        if (!/[0-9]/.test(password)) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins un chiffre' });
        }

        // Validation du rôle
        const validRoles = ['ADMINISTRATEUR', 'AGENT_CENTRAL', 'ANALYSTE_REGIE'];
        const userRole = validRoles.includes(role) ? role : 'ADMINISTRATEUR';

        // Vérifier si l'email existe déjà
        const existingUser = await authQuery('SELECT id FROM UTILISATEUR WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ error: 'Cet email est déjà utilisé' });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        // Insérer l'utilisateur avec le rôle
        const id = crypto.randomUUID();
        await authQuery(
            'INSERT INTO UTILISATEUR (id, nom, prenoms, email, password, role) VALUES (?, ?, ?, ?, ?, ?)',
            [id, nom, prenoms, email, hashedPassword, userRole]
        );

        console.log(`✅ Nouvel utilisateur inscrit: ${email} (rôle: ${userRole})`);
        res.json({
            success: true,
            user: { id, nom, prenoms, email, role: userRole }
        });
    } catch (error) {
        console.error('Erreur inscription:', error);
        res.status(500).json({ error: error.message });
    }
});

// Connexion
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Trouver l'utilisateur
        const users = await authQuery('SELECT * FROM UTILISATEUR WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        const user = users[0];

        // Vérifier le mot de passe
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        console.log(`✅ Connexion réussie: ${email} (rôle: ${user.role || 'ADMINISTRATEUR'})`);
        res.json({
            success: true,
            user: {
                id: user.id,
                nom: user.nom,
                prenoms: user.prenoms,
                email: user.email,
                role: user.role || 'ADMINISTRATEUR'
            }
        });
    } catch (error) {
        console.error('Erreur connexion:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES EXERCICE BUDGETAIRE ====================
app.get('/api/exercice-budgetaire', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM EXERCICE_BUDGETAIRE');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/exercice-budgetaire', async (req, res) => {
    try {
        const { libelle } = req.body;
        // Générer un UUID pour l'id
        const id = crypto.randomUUID();
        // Générer le code automatiquement (EX_année)
        const code = `EX_${libelle}`;
        const result = await query('INSERT INTO EXERCICE_BUDGETAIRE (id, code, libelle) VALUES (?, ?, ?)', [id, code, libelle]);
        res.json({ id, code, libelle });
    } catch (error) {
        console.error('Erreur POST exercice-budgetaire:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/exercice-budgetaire/:id', async (req, res) => {
    try {
        const { libelle } = req.body;
        await query('UPDATE EXERCICE_BUDGETAIRE SET libelle = ? WHERE id = ?', [libelle, req.params.id]);
        res.json({ id: parseInt(req.params.id), libelle });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/exercice-budgetaire/:id', async (req, res) => {
    try {
        await query('DELETE FROM EXERCICE_BUDGETAIRE WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES CADRAGE ====================
app.get('/api/cadrage', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM CADRAGE');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/cadrage', async (req, res) => {
    try {
        const { code, libelle, id_exercice } = req.body;
        const id = crypto.randomUUID();
        await query('INSERT INTO CADRAGE (id, code, libelle, id_exercice) VALUES (?, ?, ?, ?)', [id, code, libelle, id_exercice]);
        res.json({ id, code, libelle, id_exercice });
    } catch (error) {
        console.error('Erreur POST cadrage:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/cadrage/:id', async (req, res) => {
    try {
        const { code, libelle, id_exercice } = req.body;
        await query('UPDATE CADRAGE SET code = ?, libelle = ?, id_exercice = ? WHERE id = ?', [code, libelle, id_exercice, req.params.id]);
        res.json({ id: parseInt(req.params.id), code, libelle, id_exercice });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/cadrage/:id', async (req, res) => {
    try {
        await query('DELETE FROM CADRAGE WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES TYPE RUBRIQUE ====================
app.get('/api/type-rubrique', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM TYPE_RUBRIQUE');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/type-rubrique', async (req, res) => {
    try {
        const { code, libelle } = req.body;
        const id = crypto.randomUUID();
        await query('INSERT INTO TYPE_RUBRIQUE (id, code, libelle) VALUES (?, ?, ?)', [id, code, libelle]);
        res.json({ id, code, libelle });
    } catch (error) {
        console.error('Erreur POST type-rubrique:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/type-rubrique/:id', async (req, res) => {
    try {
        const { code, libelle } = req.body;
        await query('UPDATE TYPE_RUBRIQUE SET code = ?, libelle = ? WHERE id = ?', [code, libelle, req.params.id]);
        res.json({ id: parseInt(req.params.id), code, libelle });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/type-rubrique/:id', async (req, res) => {
    try {
        await query('DELETE FROM TYPE_RUBRIQUE WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES REGIE ====================
app.get('/api/regie', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM REGIE');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/regie', async (req, res) => {
    try {
        const { code, libelle } = req.body;
        const id = crypto.randomUUID();
        await query('INSERT INTO REGIE (id, code, libelle) VALUES (?, ?, ?)', [id, code, libelle]);
        res.json({ id, code, libelle });
    } catch (error) {
        console.error('Erreur POST regie:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/regie/:id', async (req, res) => {
    try {
        const { code, libelle } = req.body;
        await query('UPDATE REGIE SET code = ?, libelle = ? WHERE id = ?', [code, libelle, req.params.id]);
        res.json({ id: parseInt(req.params.id), code, libelle });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/regie/:id', async (req, res) => {
    try {
        await query('DELETE FROM REGIE WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES RUBRIQUE ====================
app.get('/api/rubrique', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM RUBRIQUE');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/rubrique', async (req, res) => {
    try {
        const { code, libelle, parent, id_cadrage, id_type_rubrique, id_regie } = req.body;
        const id = crypto.randomUUID();
        await query('INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie]);
        res.json({ id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie });
    } catch (error) {
        console.error('Erreur POST rubrique:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/rubrique/:id', async (req, res) => {
    try {
        const { code, libelle, parent, id_cadrage, id_type_rubrique, id_regie } = req.body;
        await query('UPDATE RUBRIQUE SET code = ?, libelle = ?, parent = ?, id_cadrage = ?, id_type_rubrique = ?, id_regie = ? WHERE id = ?',
            [code, libelle, parent, id_cadrage, id_type_rubrique, id_regie, req.params.id]);
        res.json({ id: parseInt(req.params.id), code, libelle, parent, id_cadrage, id_type_rubrique, id_regie });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/rubrique/:id', async (req, res) => {
    try {
        await query('DELETE FROM RUBRIQUE WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES FACTEUR ====================
app.get('/api/facteur', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM FACTEUR');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/facteur', async (req, res) => {
    try {
        const { code, libelle, unite_de_mesure, id_rubrique } = req.body;
        const id = crypto.randomUUID();
        await query('INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES (?, ?, ?, ?, ?)',
            [id, code, libelle, unite_de_mesure, id_rubrique]);
        res.json({ id, code, libelle, unite_de_mesure, id_rubrique });
    } catch (error) {
        console.error('Erreur POST facteur:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/facteur/:id', async (req, res) => {
    try {
        const { code, libelle, unite_de_mesure, id_rubrique } = req.body;
        await query('UPDATE FACTEUR SET code = ?, libelle = ?, unite_de_mesure = ?, id_rubrique = ? WHERE id = ?',
            [code, libelle, unite_de_mesure, id_rubrique, req.params.id]);
        res.json({ id: parseInt(req.params.id), code, libelle, unite_de_mesure, id_rubrique });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/facteur/:id', async (req, res) => {
    try {
        await query('DELETE FROM FACTEUR WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROUTES HYPOTHESE ====================
app.get('/api/hypothese', async (req, res) => {
    try {
        const rows = await query('SELECT * FROM HYPOTHESE');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/hypothese', async (req, res) => {
    try {
        const { valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique } = req.body;
        const id = crypto.randomUUID();
        await query('INSERT INTO HYPOTHESE (id, valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [id, valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique]);
        res.json({ id, valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique });
    } catch (error) {
        console.error('Erreur POST hypothese:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/hypothese/:id', async (req, res) => {
    try {
        const { valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique } = req.body;
        await query('UPDATE HYPOTHESE SET valeur_projetee = ?, valeur_projetee_saisie = ?, valeur_realisee = ?, ecart = ?, index_annee = ?, statut = ?, id_rubrique = ? WHERE id = ?',
            [valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique, req.params.id]);
        res.json({ id: parseInt(req.params.id), valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, statut, id_rubrique });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/hypothese/:id', async (req, res) => {
    try {
        await query('DELETE FROM HYPOTHESE WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Démarrage du serveur
Promise.all([initDatabase(), initAuthDatabase()]).then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Serveur API démarré sur http://localhost:${PORT}`);
    });
});
