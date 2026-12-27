const express = require('express');
const { books, calculateFinal } = require('./service');

const app = express();
app.use(express.json());

app.get('/books', (req, res) => res.json(books));

app.post('/cart/total', (req, res) => {
  try {
    res.json({ total: calculateFinal(req.body.items || []) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

if (require.main === module) {
  app.listen(3000, () => console.log('KitobShop: http://localhost:3000'));
}

module.exports = app;
