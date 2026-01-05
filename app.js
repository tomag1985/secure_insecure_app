const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const { decrypt } = require("./utils");

const app = express();
const db = new sqlite3.Database('users.db');

app.use(bodyParser.urlencoded({ extended: true }));

const seedDatabase = require("./seed");


// Creation of a simple frontend to show how the system works
app.get('/', (req, res) => {
  res.send(`
    <h2>Secure/Insecure demo</h2>
    <form method="POST">
      <input type="text" name="name" placeholder="Username" />
      <input type="password" name="password" placeholder="Password" />

      <br><br>

      <button type="submit" formaction="/submit-insecure">
        Vulnerable Login
      </button>

      <button type="submit" formaction="/submit-secure">
        Secure Login
      </button>
    </form>

    <hr>
  `);
});


// Insecure endpoint to test SQL injection
app.post('/submit-insecure', (req, res) => {
  // Failing example: ' OR ''='
  const name = req.body.name;
  const password = req.body.password;

  // Insecure interpolation of query, it does not prevent SQL injection
  query = "SELECT name, secret_name FROM insecure_users WHERE name = '" + name + "' AND password = '" + password + "'";

  db.all(query, [], (err, rows) => {
    if (rows.length > 0) {
      let html = "<h2>User found</h2><ul>";

      rows.forEach(user => {
        // There is no sanitisation of the variables here. Vulnerable to XSS attacks
        html += `<li>Name: ${user.name}, Secret name: ${user.secret_name}</li>`;
      });
  
      html += "</ul>";
  
      res.send(html);
    } else {
      res.send("Login failed");
    }
  });
});


// Secure endpoint to avoid SQL injection
app.post('/submit-secure', (req, res) => {
  // This will return a login failed now: ' OR ''='
  const name = req.body.name;
  const password = req.body.password;

  // Parameterized query to avoid sql injections:
  const query = "SELECT name, password, secret_name FROM secure_users WHERE name = ? LIMIT 1";

  db.all(query, [name], async (err, rows) => {
    if (rows.length > 0) {
      // Comparing hashed input with hashed stored password
      const valid = await bcrypt.compare(password, rows[0].password);

      // If the comparison is false, we will send the failure
      if (!valid) {
        return res.send("Login failed");
      }

      let html = "<h2>Users found</h2><ul>";
      // To make this endpoint more secure we are escaping the 
      // html to prevent xss attacks by ensuring the browser treats the input as
      // plain text rather than executable code.
      rows.forEach(user => {
        const safeName = escapeHTML(user.name);
        const decryptedSecret = decrypt(user.secret_name);
        const secretName = escapeHTML(decryptedSecret);
      
        html += `<li>Name: ${safeName}, Secret name: ${secretName}</li>`;
      });
  
      html += "</ul>";
      res.send(html);
    } else {
      res.send("Login failed");
    }
  });
});


// Function to escape HTML and prevent xss attacks
function escapeHTML(str) {
  // SOURCE: https://medium.com/@mhumble_90688/dom-xss-and-javascript-logic-escaping-html-escaping-danger-9d6de6b406e5
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

seedDatabase(db).then(() => {
  app.listen(3000, () => {
    console.log("App running at http://localhost:3000");
  });
});
