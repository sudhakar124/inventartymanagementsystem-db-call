const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(cors());

/* 📦 CREATE TABLE (runs when server starts) */
db.run(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    quantity INTEGER,
    price REAL
  )
`);

/* 🔵 GET ALL PRODUCTS */
app.get('/products', (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) throw err;
    res.json(rows);
  });
});

/* 🔍 GET SINGLE PRODUCT */
app.get('/products/:id', (req, res) => {
  db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
    if (err) throw err;
    res.json(row);
  });
});

/* 🟢 ADD PRODUCT */
app.post('/products', (req, res) => {
  const { name, quantity, price } = req.body;

  // ✅ VALIDATION (paste here)
  if (!name || quantity < 0 || price <= 0) {
    return res.send("Invalid data");
  }

  db.run(
    "INSERT INTO products (name, quantity, price) VALUES (?, ?, ?)",
    [name, quantity, price],
    function (err) {
      if (err) throw err;

      // ✅ BETTER RESPONSE
      res.json({
        message: "Product added successfully"
      });
    }
  );
});
/* 🟡 UPDATE PRODUCT */
app.put('/products/:id', (req, res) => {
  const { name, quantity, price } = req.body;

  db.run(
    "UPDATE products SET name=?, quantity=?, price=? WHERE id=?",
    [name, quantity, price, req.params.id],
    function (err) {
      if (err) throw err;
      res.send("Product updated");
    }
  );
});

/* 🔴 DELETE PRODUCT */
app.delete('/products/:id', (req, res) => {
  db.run(
    "DELETE FROM products WHERE id=?",
    [req.params.id],
    function (err) {
      if (err) throw err;
      res.send("Product deleted");
    }
  );
});

/* 🛒 SELL PRODUCT */
app.post('/products/:id/sell', (req, res) => {
  const qty = req.body.quantity;

  db.run(
    "UPDATE products SET quantity = quantity - ? WHERE id=? AND quantity >= ?",
    [qty, req.params.id, qty],
    function (err) {
      if (err) throw err;

      if (this.changes === 0) {
        return res.send("Not enough stock");
      }

      res.send("Product sold");
    }
  );
});

/* 📦 RESTOCK PRODUCT */
app.post('/products/:id/restock', (req, res) => {
  const qty = req.body.quantity;

  db.run(
    "UPDATE products SET quantity = quantity + ? WHERE id=?",
    [qty, req.params.id],
    function (err) {
      if (err) throw err;
      res.send("Stock added");
    }
  );
});

/* 🚀 START SERVER */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});