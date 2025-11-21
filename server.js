const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ NUEVA BASE DE DATOS COMPARTIDA DEL EQUIPO
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://jovenescreativos:AngjYhQeY0KpTLuR@proyecto-final-jc.yhgniab.mongodb.net/gametracker?retryWrites=true&w=majority';

// ✅ CONEXIÓN MEJORADA
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Conectado a MongoDB Atlas (Base de datos del equipo)');
    return true;
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    console.log('🔧 Usando almacenamiento en memoria temporal...');
    return false;
  }
};

// ✅ ESQUEMA DEL JUEGO
const gameSchema = new mongoose.Schema({
  title: { type: String, required: true },
  platform: { type: String, required: true },
  status: { type: String, default: 'pendiente' },
  hoursPlayed: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  genre: { type: String, default: '' },
  releaseYear: { type: Number, default: null },
  image: { type: String, default: '' }
}, { 
  timestamps: true 
});

const Game = mongoose.model('Game', gameSchema);

// ✅ SISTEMA HÍBRIDO MEJORADO
let juegosEnMemoria = [];
let nextId = 1;
let useMongoDB = false;

// Inicializar aplicación
const initializeApp = async () => {
  useMongoDB = await connectDB();
};

// ✅ FUNCIONES HÍBRIDAS (las mismas que antes)
const getGames = async () => {
  if (useMongoDB) {
    try {
      return await Game.find().sort({ createdAt: -1 });
    } catch (error) {
      console.error('Error con MongoDB, usando memoria:', error);
      return juegosEnMemoria;
    }
  } else {
    return juegosEnMemoria;
  }
};

const createGame = async (gameData) => {
  if (useMongoDB) {
    try {
      const game = new Game(gameData);
      return await game.save();
    } catch (error) {
      console.error('Error con MongoDB, usando memoria:', error);
      return createGameInMemory(gameData);
    }
  } else {
    return createGameInMemory(gameData);
  }
};

const createGameInMemory = (gameData) => {
  const newGame = {
    _id: nextId++,
    ...gameData,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  juegosEnMemoria.push(newGame);
  return newGame;
};

const updateGame = async (id, gameData) => {
  if (useMongoDB) {
    try {
      return await Game.findByIdAndUpdate(id, gameData, { new: true });
    } catch (error) {
      console.error('Error con MongoDB, usando memoria:', error);
      return updateGameInMemory(id, gameData);
    }
  } else {
    return updateGameInMemory(id, gameData);
  }
};

const updateGameInMemory = (id, gameData) => {
  const index = juegosEnMemoria.findIndex(g => g._id == id);
  if (index !== -1) {
    juegosEnMemoria[index] = { 
      ...juegosEnMemoria[index], 
      ...gameData, 
      updatedAt: new Date() 
    };
    return juegosEnMemoria[index];
  }
  return null;
};

const deleteGame = async (id) => {
  if (useMongoDB) {
    try {
      await Game.findByIdAndDelete(id);
      return true;
    } catch (error) {
      console.error('Error con MongoDB, usando memoria:', error);
      return deleteGameInMemory(id);
    }
  } else {
    return deleteGameInMemory(id);
  }
};

const deleteGameInMemory = (id) => {
  const index = juegosEnMemoria.findIndex(g => g._id == id);
  if (index !== -1) {
    juegosEnMemoria.splice(index, 1);
    return true;
  }
  return false;
};

const getStats = async () => {
  const games = await getGames();
  return {
    total: games.length,
    completados: games.filter(g => g.status === 'completado').length,
    jugando: games.filter(g => g.status === 'jugando').length,
    pendientes: games.filter(g => g.status === 'pendiente').length,
    horasTotales: games.reduce((total, g) => total + (g.hoursPlayed || 0), 0)
  };
};

// ✅ RUTAS (igual que antes)
app.get('/api/games', async (req, res) => {
  try {
    const games = await getGames();
    res.json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/games', async (req, res) => {
  try {
    const game = await createGame(req.body);
    res.status(201).json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/games/:id', async (req, res) => {
  try {
    const game = await updateGame(req.params.id, req.body);
    if (!game) {
      return res.status(404).json({ error: 'Juego no encontrado' });
    }
    res.json(game);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/games/:id', async (req, res) => {
  try {
    const deleted = await deleteGame(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Juego no encontrado' });
    }
    res.json({ message: 'Juego eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/test', async (req, res) => {
  try {
    const dbStatus = useMongoDB ? 'MongoDB Atlas (Equipo) ✅' : 'Memoria 💾';
    const games = await getGames();
    
    res.json({
      message: '✅ Backend funcionando correctamente',
      database: dbStatus,
      totalGames: games.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      message: '❌ Error en el servidor',
      error: error.message 
    });
  }
});

// ✅ INICIAR APLICACIÓN
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log('='.repeat(60));
  console.log('🎮 GAMETRACKER - BACKEND DEL EQUIPO');
  console.log(`📍 http://localhost:${PORT}`);
  
  await initializeApp();
  
  if (useMongoDB) {
    console.log('🗄️  Base de datos: MongoDB Atlas (Compartida)');
    console.log('👥  Estado: Conectado con el equipo ✅');
  } else {
    console.log('🗄️  Base de datos: Memoria temporal');
    console.log('⚠️   Estado: Sin conexión al equipo');
  }
  
  console.log('='.repeat(60));
});