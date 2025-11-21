const express = require('express');
const router = express.Router();
const Game = require('../models/Game');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Validaciones
const gameValidation = [
  body('title').notEmpty().withMessage('El título es requerido'),
  body('genre').isArray({ min: 1 }).withMessage('Al menos un género es requerido'),
  body('platform').isArray({ min: 1 }).withMessage('Al menos una plataforma es requerida'),
  body('developer').notEmpty().withMessage('El desarrollador es requerido'),
  body('personalRating').optional().isInt({ min: 1, max: 10 }).withMessage('La calificación debe estar entre 1 y 10'),
  body('hoursPlayed').optional().isFloat({ min: 0 }).withMessage('Las horas jugadas no pueden ser negativas')
];

// Obtener todos los juegos del usuario
router.get('/', auth, async (req, res) => {
  try {
    const { status, genre, platform, search } = req.query;
    let filter = { userId: req.user.id };
    
    // Aplicar filtros
    if (status && status !== 'todos') {
      filter.status = status;
    }
    if (genre) {
      filter.genre = { $in: genre.split(',') };
    }
    if (platform) {
      filter.platform = { $in: platform.split(',') };
    }
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const games = await Game.find(filter).sort({ title: 1 });
    res.json(games);
  } catch (error) {
    console.error('Error obteniendo juegos:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// Obtener estadísticas de juegos
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await Game.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          totalGames: { $sum: 1 },
          totalHours: { $sum: '$hoursPlayed' },
          averageRating: { $avg: '$personalRating' },
          byStatus: {
            $push: {
              status: '$status',
              count: 1
            }
          },
          byGenre: {
            $push: '$genre'
          }
        }
      },
      {
        $project: {
          totalGames: 1,
          totalHours: 1,
          averageRating: { $round: ['$averageRating', 2] },
          statusBreakdown: {
            $arrayToObject: {
              $map: {
                input: '$byStatus',
                as: 'item',
                in: {
                  k: '$$item.status',
                  v: {
                    $sum: '$$item.count'
                  }
                }
              }
            }
          }
        }
      }
    ]);

    const result = stats[0] || {
      totalGames: 0,
      totalHours: 0,
      averageRating: 0,
      statusBreakdown: {}
    };

    res.json(result);
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// Obtener un juego específico
router.get('/:id', auth, async (req, res) => {
  try {
    const game = await Game.findOne({ _id: req.params.id, userId: req.user.id });
    if (!game) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }
    res.json(game);
  } catch (error) {
    console.error('Error obteniendo juego:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// Crear nuevo juego
router.post('/', auth, gameValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const game = new Game({
      ...req.body,
      userId: req.user.id
    });

    const newGame = await game.save();
    res.status(201).json(newGame);
  } catch (error) {
    console.error('Error creando juego:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Ya tienes un juego con este título' });
    }
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// Actualizar juego
router.put('/:id', auth, gameValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const game = await Game.findOne({ _id: req.params.id, userId: req.user.id });
    if (!game) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }

    Object.assign(game, req.body);
    const updatedGame = await game.save();
    res.json(updatedGame);
  } catch (error) {
    console.error('Error actualizando juego:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// Eliminar juego
router.delete('/:id', auth, async (req, res) => {
  try {
    const game = await Game.findOne({ _id: req.params.id, userId: req.user.id });
    if (!game) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }

    await Game.deleteOne({ _id: req.params.id });
    res.json({ message: 'Juego eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando juego:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

module.exports = router;