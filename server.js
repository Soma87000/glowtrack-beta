const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Fichiers de données
const DATA_FILE = path.join(__dirname, 'emails.json');
const TRACKING_FILE = path.join(__dirname, 'tracking.json');

// Initialiser les fichiers s'ils n'existent pas
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(TRACKING_FILE)) {
    fs.writeFileSync(TRACKING_FILE, JSON.stringify([], null, 2));
}

// Route pour recevoir les données
app.post('/submit', (req, res) => {
    try {
        const { prenom, age, email, timestamp, date } = req.body;

        // Validation
        if (!prenom || !age || !email) {
            return res.status(400).json({ error: 'Données manquantes' });
        }

        // Lire les données existantes
        const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

        // Ajouter la nouvelle entrée
        const newEntry = {
            prenom,
            age: parseInt(age),
            email,
            timestamp,
            date
        };

        data.push(newEntry);

        // Sauvegarder dans le fichier
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

        console.log('✅ Nouvelle inscription:', newEntry);
        console.log('📊 Total inscriptions:', data.length);

        res.json({ success: true, message: 'Données sauvegardées' });

    } catch (error) {
        console.error('❌ Erreur:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route pour tracker les événements
app.post('/track', (req, res) => {
    try {
        const trackingData = JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf8'));
        
        trackingData.push(req.body);
        
        fs.writeFileSync(TRACKING_FILE, JSON.stringify(trackingData, null, 2));
        
        res.json({ success: true });
    } catch (error) {
        console.error('❌ Erreur tracking:', error);
        res.status(500).json({ error: 'Erreur tracking' });
    }
});

// Route pour voir toutes les données
app.get('/data', (req, res) => {
    try {
        const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Erreur lecture données' });
    }
});

// Route pour voir les statistiques
app.get('/stats', (req, res) => {
    try {
        const tracking = JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf8'));
        const emails = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        
        // Compter les événements
        const stats = {
            total_page_views: tracking.filter(e => e.event === 'page_view').length,
            total_click_start: tracking.filter(e => e.event === 'click_start_button').length,
            total_complete_step1: tracking.filter(e => e.event === 'complete_step1').length,
            total_complete_step2: tracking.filter(e => e.event === 'complete_step2').length,
            total_form_submitted: tracking.filter(e => e.event === 'form_submitted').length,
            total_inscriptions: emails.length,
            
            // Taux de conversion
            conversion_rate_start: tracking.filter(e => e.event === 'page_view').length > 0 
                ? ((tracking.filter(e => e.event === 'click_start_button').length / tracking.filter(e => e.event === 'page_view').length) * 100).toFixed(2) + '%'
                : '0%',
            
            conversion_rate_complete: tracking.filter(e => e.event === 'click_start_button').length > 0
                ? ((emails.length / tracking.filter(e => e.event === 'click_start_button').length) * 100).toFixed(2) + '%'
                : '0%',
            
            derniere_activite: tracking.length > 0 ? tracking[tracking.length - 1].date : 'Aucune'
        };
        
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Erreur lecture stats' });
    }
});

// Page HTML pour voir les stats en direct
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>GlowTrack - Dashboard</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    font-family: 'Arial', sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: #fff;
                    padding: 40px 20px;
                    min-height: 100vh;
                }
                .container {
                    max-width: 1200px;
                    margin: 0 auto;
                }
                h1 {
                    font-size: 48px;
                    margin-bottom: 40px;
                    text-align: center;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 20px;
                    margin-bottom: 40px;
                }
                .stat-card {
                    background: rgba(255,255,255,0.1);
                    backdrop-filter: blur(10px);
                    border: 2px solid rgba(255,255,255,0.2);
                    border-radius: 15px;
                    padding: 30px;
                    text-align: center;
                }
                .stat-number {
                    font-size: 48px;
                    font-weight: bold;
                    margin: 10px 0;
                }
                .stat-label {
                    font-size: 14px;
                    opacity: 0.8;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .refresh-btn {
                    background: #fff;
                    color: #667eea;
                    border: none;
                    padding: 15px 40px;
                    border-radius: 50px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                    display: block;
                    margin: 0 auto;
                    transition: transform 0.2s;
                }
                .refresh-btn:hover {
                    transform: scale(1.05);
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>📊 GlowTrack Dashboard</h1>
                
                <div class="stats-grid" id="statsGrid">
                    <div class="stat-card">
                        <div class="stat-label">Visites de la page</div>
                        <div class="stat-number" id="pageViews">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Clics "Je commence"</div>
                        <div class="stat-number" id="clickStart">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Étape 1 complétée</div>
                        <div class="stat-number" id="step1">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Étape 2 complétée</div>
                        <div class="stat-number" id="step2">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Formulaires soumis</div>
                        <div class="stat-number" id="submitted">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Total inscriptions</div>
                        <div class="stat-number" id="inscriptions">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Taux de clic</div>
                        <div class="stat-number" id="conversionStart">-</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-label">Taux de complétion</div>
                        <div class="stat-number" id="conversionComplete">-</div>
                    </div>
                </div>
                
                <button class="refresh-btn" onclick="loadStats()">🔄 Actualiser</button>
            </div>
            
            <script>
                async function loadStats() {
                    try {
                        const response = await fetch('/stats');
                        const stats = await response.json();
                        
                        document.getElementById('pageViews').textContent = stats.total_page_views;
                        document.getElementById('clickStart').textContent = stats.total_click_start;
                        document.getElementById('step1').textContent = stats.total_complete_step1;
                        document.getElementById('step2').textContent = stats.total_complete_step2;
                        document.getElementById('submitted').textContent = stats.total_form_submitted;
                        document.getElementById('inscriptions').textContent = stats.total_inscriptions;
                        document.getElementById('conversionStart').textContent = stats.conversion_rate_start;
                        document.getElementById('conversionComplete').textContent = stats.conversion_rate_complete;
                    } catch (error) {
                        console.error('Erreur:', error);
                    }
                }
                
                // Charger les stats au démarrage
                loadStats();
                
                // Auto-refresh toutes les 5 secondes
                setInterval(loadStats, 5000);
            </script>
        </body>
        </html>
    `);
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`📁 Fichier de données: ${DATA_FILE}`);
    console.log(`📈 Fichier de tracking: ${TRACKING_FILE}`);
});
