const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  gameId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: [true, 'El ID del juego es requerido']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'El ID del usuario es requerido']
  },
  rating: {
    type: Number,
    required: [true, 'La calificación es requerida'],
    min: [1, 'La calificación mínima es 1'],
    max: [10, 'La calificación máxima es 10']
  },
  title: {
    type: String,
    required: [true, 'El título de la reseña es requerido'],
    trim: true,
    maxlength: [100, 'El título no puede tener más de 100 caracteres']
  },
  content: {
    type: String,
    required: [true, 'El contenido de la reseña es requerido'],
    maxlength: [2000, 'El contenido no puede tener más de 2000 caracteres']
  },
  pros: [{
    type: String,
    trim: true,
    maxlength: [100, 'Cada punto positivo no puede tener más de 100 caracteres']
  }],
  cons: [{
    type: String,
    trim: true,
    maxlength: [100, 'Cada punto negativo no puede tener más de 100 caracteres']
  }],
  playtime: {
    type: Number,
    min: [0, 'El tiempo de juego no puede ser negativo']
  },
  completionStatus: {
    type: String,
    enum: {
      values: ['completado', 'sin completar', 'en progreso'],
      message: 'El estado de completado debe ser: completado, sin completar o en progreso'
    },
    default: 'sin completar'
  },
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices compuestos
reviewSchema.index({ gameId: 1, userId: 1 }, { unique: true });
reviewSchema.index({ userId: 1, createdAt: -1 });

// Middleware para validar que el usuario sea dueño del juego
reviewSchema.pre('save', async function(next) {
  const Game = mongoose.model('Game');
  const game = await Game.findOne({ _id: this.gameId, userId: this.userId });
  
  if (!game) {
    next(new Error('No tienes permiso para reseñar este juego'));
  }
  next();
});

module.exports = mongoose.model('Review', reviewSchema);