//const db = require("./db");
const bcrypt = require("bcrypt");
const { encrypt } = require("./utils");


async function seedDatabase(db) {
    return new Promise((resolve, reject) => {
        db.serialize(async () => {
            // Creation of the table and adding some data
            try {
                db.run(`DROP TABLE IF EXISTS insecure_users`);
                db.run(`DROP TABLE IF EXISTS secure_users`);

                // Creation of insecure table with no encryption of passwords
                db.run(`
                CREATE TABLE IF NOT EXISTS insecure_users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    password TEXT,
                    secret_name TEXT
                )
                `);

                // Creation of secure table with encryption of passwords
                db.run(`
                CREATE TABLE IF NOT EXISTS secure_users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    password TEXT,
                    secret_name TEXT
                )
                `);

                // Hashing of passwords for secure version
                const hashedAlice = await bcrypt.hash("password123", 10);
                const hashedBob = await bcrypt.hash("secret456", 10);
                const hashedHack = await bcrypt.hash("hack", 10);
            
                db.run(`INSERT INTO insecure_users (name, password, secret_name) VALUES (?, ?, ?)`, ["alice", "password123", "my secret name"]);
                db.run(`INSERT INTO insecure_users (name, password, secret_name) VALUES (?, ?, ?)`, ["bob", "secret456", "another secret name"]);
                //The secret_name of this user will display an alert
                db.run(`INSERT INTO insecure_users (name, password, secret_name) VALUES (?, ?, ?)`, ["hack", "hack", "<script>alert('Hacked!')</script>"]);

                // The secret_name is encrypted and will be decrypted when displaying
                db.run(`INSERT INTO secure_users (name, password, secret_name) VALUES (?, ?, ?)`, ["alice", hashedAlice, encrypt("secret")]);
                db.run(`INSERT INTO secure_users (name, password, secret_name) VALUES (?, ?, ?)`, ["bob", hashedBob, encrypt("secret")]);
                db.run(`INSERT INTO secure_users (name, password, secret_name) VALUES (?, ?, ?)`, ["hack", hashedHack, encrypt("<script>alert('Hacked!')</script>")]);
        
                resolve();
            } catch (err) {
                reject(err);
            }

        });
    });
}
module.exports = seedDatabase;        