// Script de création de la base carrefour.db (équivalent de la manipulation SQLiteStudio)
// Usage : node creer_bdd.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(path.join(__dirname, "carrefour.db"));

// Calcule la clé de contrôle EAN-13 à partir des 12 premiers chiffres
function ean13(douze) {
    let somme = 0;
    for (let i = 0; i < 12; i++) somme += Number(douze[i]) * (i % 2 === 0 ? 1 : 3);
    return douze + ((10 - (somme % 10)) % 10);
}

const articles = [
    ["Nutella 400g", 3.49, "301762042200", 25],
    ["Coca-Cola 33cl", 0.89, "544900000099", 120],
    ["Eau Cristaline 1,5L", 0.35, "327408000500", 200],
    ["Lait demi-écrémé 1L", 1.05, "356007004862", 80],
    ["Pâtes Panzani 500g", 1.29, "303859001200", 60],
    ["Café moulu 250g", 2.99, "376001234567", 40],
];

db.serialize(() => {
    db.run("DROP TABLE IF EXISTS articles");
    db.run(`CREATE TABLE articles (
        id          INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        designation TEXT (128) NOT NULL,
        prix        REAL NOT NULL,
        codeBarre   TEXT (13) NOT NULL,
        quantite    INTEGER DEFAULT (0),
        CONSTRAINT article UNIQUE (codeBarre)
    )`);
    const stmt = db.prepare("INSERT INTO articles (designation, prix, codeBarre, quantite) VALUES (?, ?, ?, ?)");
    for (const [d, p, c, q] of articles) stmt.run(d, p, ean13(c), q);
    stmt.finalize();
    db.all("SELECT * FROM articles", (err, rows) => {
        if (err) throw err;
        console.table(rows);
        db.close();
    });
});
