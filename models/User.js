const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'El nombre de usuario es requerido'],
    unique: true,
    trim: true,
    minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
    maxlength: [30, 'El nombre de usuario no puede tener más de 30 caracteres'],
    match: [/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guiones bajos']
  },
  email: {
    type: String,
    required: [true, 'El email es requerido'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Por favor ingresa un email válido']
  },
  password: {
    type: String,
    required: [true, 'La contraseña es requerida'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
  },
  profile: {
    displayName: {
      type: String,
      trim: true,
      maxlength: [50, 'El nombre para mostrar no puede tener más de 50 caracteres']
    },
    bio: {
      type: String,
      maxlength: [500, 'La biografía no puede tener más de 500 caracteres']
    },
    avatar: {
      type: String,
      default: '/images/default-avatar.png'
    },
    favoriteGenres: [String],
    favoritePlatforms: [String]
  },
  stats: {
    totalGames: {
      type: Number,
      default: 0
    },
    totalHours: {
      type: Number,
      default: 0
    },
    completedGames: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Encriptar contraseña antes de guardar
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Método para comparar contraseñas
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Virtual para el nombre a mostrar
userSchema.virtual('displayName').get(function() {
  return this.profile.displayName || this.username;
});

module.exports = mongoose.model('User', userSchema);