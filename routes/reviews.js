const express = require('express');
const router = express.Router();

// Ruta de prueba temporal para reviews
router.get('/', (req, res) => {
  res.json({ message: 'Reviews route is working!' });
});

module.exports = router;