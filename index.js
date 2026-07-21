require('dotenv').config();

const express = require('express');

const app = express();
const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.json({ message: 'HireHub API is running' });
});

app.get('/test', (req, res) => {
  res.json({ message: 'Test page' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
