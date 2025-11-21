const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'El título es requerido'],
    trim: true,
    maxlength: [100, 'El título no puede tener más de 100 caracteres']
  },
  genre: [{
    type: String,
    required: [true, 'Al menos un género es requerido'],
    trim: true
  }],
  platform: [{
    type: String,
    required: [true, 'Al menos una plataforma es requerida'],
    trim: true
  }],
  releaseDate: {
    type: Date,
    required: [true, 'La fecha de lanzamiento es requerida']
  },
  developer: {
    type: String,
    required: [true, 'El desarrollador es requerido'],
    trim: true
  },
  publisher: {
    type: String,
    trim: true
  },
  coverImage: {
    type: String,
    default: '/images/default-game-cover.jpg'
  },
  description: {
    type: String,
    maxlength: [1000, 'La descripción no puede tener más de 1000 caracteres']
  },
  personalRating: {
    type: Number,
    min: [1, 'La calificación mínima es 1'],
    max: [10, 'La calificación máxima es 10'],
    default: 0
  },
  status: {
    type: String,
    enum: {
      values: ['pendiente', 'jugando', 'completado', 'abandonado'],
      message: 'El estado debe ser: pendiente, jugando, completado o abandonado'
    },
    default: 'pendiente'
  },
  hoursPlayed: {
    type: Number,
    min: [0, 'Las horas jugadas no pueden ser negativas'],
    default: 0
  },
  completionDate: Date,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Índices para mejor rendimiento
gameSchema.index({ userId: 1, title: 1 });
gameSchema.index({ userId: 1, status: 1 });
gameSchema.index({ userId: 1, genre: 1 });

module.exports = mongoose.model('Game', gameSchema);