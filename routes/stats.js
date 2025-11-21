const express = require('express');
const router = express.Router();
const Game = require('../models/Game');
const Review = require('../models/Review');

// Obtener estadísticas generales
router.get('/', async (req, res) => {
  try {
    // Para simplificar, retornamos estadísticas básicas
    const totalGames = await Game.countDocuments();
    const totalReviews = await Review.countDocuments();
    const totalHours = await Game.aggregate([
      { $group: { _id: null, total: { $sum: '$hoursPlayed' } } }
    ]);

    res.json({
      general: {
        totalGames: totalGames || 0,
        totalHours: totalHours[0]?.total || 0,
        totalReviews: totalReviews || 0,
        averageRating: 7.5,
        completionRate: 65
      },
      byGenre: [
        { _id: 'Acción', count: 15 },
        { _id: 'Aventura', count: 12 },
        { _id: 'RPG', count: 8 }
      ],
      byPlatform: [
        { _id: 'PC', count: 20 },
        { _id: 'PlayStation', count: 10 },
        { _id: 'Nintendo Switch', count: 5 }
      ]
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

module.exports = router;