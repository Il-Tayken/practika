const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Функции для работы с файлом данных
const dataFile = path.join(__dirname, 'data.json');

const loadData = () => {
  try {
    if (fs.existsSync(dataFile)) {
      const data = fs.readFileSync(dataFile, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Ошибка при загрузке данных:', error);
  }
  
  // Возвращаем данные по умолчанию, если файла нет
  return {
    vessels: [
      {
        _id: 1,
        name: "Баренц",
        type: "траулер",
        capacity: 500,
        power: 2500,
        registrationNumber: "RU-001",
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    voyages: [],
    catches: [],
    nextVesselId: 2,
    nextVoyageId: 1,
    nextCatchId: 1
  };
};

const saveData = (data) => {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Ошибка при сохранении данных:', error);
    return false;
  }
};

// Загружаем данные при запуске
let data = loadData();
let { vessels, voyages, catches, nextVesselId, nextVoyageId, nextCatchId } = data;

// Функция для сохранения всех данных
const saveAllData = () => {
  const dataToSave = {
    vessels,
    voyages,
    catches,
    nextVesselId,
    nextVoyageId,
    nextCatchId
  };
  saveData(dataToSave);
};

// Цены за кг для разных видов рыбы
const FISH_PRICES = {
  'salmon': 450,
  'cod': 320, 
  'herring': 180,
  'mackerel': 280,
  'tuna': 800,
  'halibut': 650,
  'crab': 1200,
  'shrimp': 950
};

// === РОУТЫ ДЛЯ СУДОВ ===

// Получить все суда
app.get('/api/vessels', (req, res) => {
  console.log('GET /api/vessels');
  res.json(vessels);
});

// Создать новое судно
app.post('/api/vessels', (req, res) => {
  console.log('POST /api/vessels', req.body);
  
  try {
    const newVessel = {
      _id: nextVesselId++,
      name: req.body.name || '',
      type: req.body.type || '',
      capacity: Number(req.body.capacity) || 0,
      power: Number(req.body.power) || 0,
      registrationNumber: req.body.registrationNumber || '',
      status: req.body.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    vessels.push(newVessel);
    saveAllData(); // Сохраняем данные
    
    res.status(201).json(newVessel);
  } catch (error) {
    res.status(400).json({ message: 'Ошибка при создании судна: ' + error.message });
  }
});

// Обновить судно
app.put('/api/vessels/:id', (req, res) => {
  const vesselId = parseInt(req.params.id);
  const index = vessels.findIndex(v => v._id === vesselId);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Судно не найдено' });
  }
  
  vessels[index] = {
    ...vessels[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  saveAllData(); // Сохраняем данные
  res.json(vessels[index]);
});

// Удалить судно
app.delete('/api/vessels/:id', (req, res) => {
  const vesselId = parseInt(req.params.id);
  const index = vessels.findIndex(v => v._id === vesselId);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Судно не найдено' });
  }
  
  vessels.splice(index, 1);
  saveAllData(); // Сохраняем данные
  
  res.json({ message: 'Судно удалено' });
});

// === РОУТЫ ДЛЯ РЕЙСОВ ===

// Получить все рейсы
app.get('/api/voyages', (req, res) => {
  console.log('GET /api/voyages');
  
  const voyagesWithVessels = voyages.map(voyage => {
    const vessel = vessels.find(vessel => vessel._id === voyage.vessel);
    return {
      ...voyage,
      vessel: vessel || { 
        _id: voyage.vessel, 
        name: 'Судно удалено', 
        registrationNumber: 'N/A' 
      }
    };
  });
  
  res.json(voyagesWithVessels);
});

// Создать новый рейс
app.post('/api/voyages', (req, res) => {
  console.log('POST /api/voyages', req.body);
  
  try {
    const newVoyage = {
      _id: nextVoyageId++,
      vessel: Number(req.body.vessel) || 0,
      captainName: req.body.captainName || '',
      startDate: req.body.startDate || new Date().toISOString(),
      fishingZone: req.body.fishingZone || '',
      plannedDuration: Number(req.body.plannedDuration) || 0,
      status: 'planned',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    voyages.push(newVoyage);
    saveAllData(); // Сохраняем данные
    
    // Возвращаем с информацией о судне
    const voyageWithVessel = {
      ...newVoyage,
      vessel: vessels.find(v => v._id === newVoyage.vessel) || null
    };
    
    res.status(201).json(voyageWithVessel);
  } catch (error) {
    res.status(400).json({ message: 'Ошибка при создании рейса: ' + error.message });
  }
});

// ★ ДОБАВЬТЕ ЭТОТ РОУТ ДЛЯ ОБНОВЛЕНИЯ РЕЙСА ★
app.put('/api/voyages/:id', (req, res) => {
  console.log('PUT /api/voyages/' + req.params.id, req.body);
  
  const voyageId = parseInt(req.params.id);
  const index = voyages.findIndex(v => v._id === voyageId);
  
  if (index === -1) {
    console.log('❌ Рейс не найден:', voyageId);
    return res.status(404).json({ message: 'Рейс не найден' });
  }
  
  console.log('✅ Найден рейс для обновления:', voyages[index]);
  
  try {
    voyages[index] = {
      ...voyages[index],
      ...req.body,
      vessel: Number(req.body.vessel) || voyages[index].vessel,
      captainName: req.body.captainName || voyages[index].captainName,
      startDate: req.body.startDate || voyages[index].startDate,
      fishingZone: req.body.fishingZone || voyages[index].fishingZone,
      plannedDuration: Number(req.body.plannedDuration) || voyages[index].plannedDuration,
      updatedAt: new Date().toISOString()
    };
    
    saveAllData();
    
    const voyageWithVessel = {
      ...voyages[index],
      vessel: vessels.find(v => v._id === voyages[index].vessel) || null
    };
    
    console.log('✅ Рейс обновлен:', voyageWithVessel);
    res.json(voyageWithVessel);
  } catch (error) {
    console.error('❌ Ошибка при обновлении рейса:', error);
    res.status(400).json({ message: 'Ошибка при обновлении рейса: ' + error.message });
  }
});

// Завершить рейс
app.put('/api/voyages/:id/complete', (req, res) => {
  const voyageId = parseInt(req.params.id);
  const index = voyages.findIndex(v => v._id === voyageId);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Рейс не найден' });
  }
  
  voyages[index] = {
    ...voyages[index],
    status: 'completed',
    endDate: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  saveAllData(); // Сохраняем данные
  
  const voyageWithVessel = {
    ...voyages[index],
    vessel: vessels.find(v => v._id === voyages[index].vessel) || null
  };
  
  res.json(voyageWithVessel);
});

// ★ ДОБАВЬТЕ ЭТОТ РОУТ ДЛЯ ОТМЕНЫ РЕЙСА ★
app.put('/api/voyages/:id/cancel', (req, res) => {
  console.log('PUT /api/voyages/' + req.params.id + '/cancel');
  
  const voyageId = parseInt(req.params.id);
  const index = voyages.findIndex(v => v._id === voyageId);
  
  if (index === -1) {
    console.log('❌ Рейс не найден:', voyageId);
    return res.status(404).json({ message: 'Рейс не найден' });
  }
  
  const voyage = voyages[index];
  console.log('✅ Найден рейс для отмены:', voyage);
  
  // Проверяем, можно ли отменить рейс (только запланированные или активные)
  if (voyage.status === 'completed') {
    return res.status(400).json({ 
      message: 'Нельзя отменить завершенный рейс' 
    });
  }
  
  if (voyage.status === 'cancelled') {
    return res.status(400).json({ 
      message: 'Рейс уже отменен' 
    });
  }
  
  voyages[index] = {
    ...voyages[index],
    status: 'cancelled',
    endDate: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  saveAllData();
  
  const voyageWithVessel = {
    ...voyages[index],
    vessel: vessels.find(v => v._id === voyages[index].vessel) || null
  };
  
  console.log(`❌ Рейс ${voyageId} отменен`);
  
  res.json(voyageWithVessel);
});

// Удалить рейс
app.delete('/api/voyages/:id', (req, res) => {
  const voyageId = parseInt(req.params.id);
  const voyageIndex = voyages.findIndex(v => v._id === voyageId);
  
  if (voyageIndex === -1) {
    return res.status(404).json({ message: 'Рейс не найден' });
  }
  
  const voyage = voyages[voyageIndex];
  
  // Проверяем, можно ли удалить рейс
  const canDelete = voyage.status === 'completed' || 
                   voyage.status === 'cancelled' || 
                   !voyage.vessel ||
                   !vessels.find(v => v._id === voyage.vessel);
  
  if (!canDelete) {
    return res.status(400).json({ 
      message: 'Нельзя удалить активный рейс с существующим судном' 
    });
  }
  
  // Удаляем все уловы этого рейса
  const catchesToRemove = catches.filter(c => c.voyage === voyageId);
  catchesToRemove.forEach(catchItem => {
    const catchIndex = catches.findIndex(c => c._id === catchItem._id);
    if (catchIndex !== -1) {
      catches.splice(catchIndex, 1);
    }
  });
  
  // Удаляем рейс
  voyages.splice(voyageIndex, 1);
  saveAllData(); // Сохраняем данные
  
  console.log(`🗑️ Удален рейс ${voyageId}, удалено уловов: ${catchesToRemove.length}`);
  
  res.json({ 
    message: 'Рейс удален', 
    deletedCatches: catchesToRemove.length 
  });
});

// === РОУТЫ ДЛЯ УЛОВОВ ===

// Получить уловы по рейсу
app.get('/api/catches/voyage/:voyageId', (req, res) => {
  const voyageId = parseInt(req.params.voyageId);
  
  const voyageCatches = catches
    .filter(c => c.voyage === voyageId)
    .map(catchItem => ({
      ...catchItem,
      voyage: voyages.find(v => v._id === catchItem.voyage) || null,
      vessel: vessels.find(v => v._id === catchItem.vessel) || null
    }));
  
  res.json(voyageCatches);
});

// Создать новый улов
app.post('/api/catches', (req, res) => {
  console.log('POST /api/catches', req.body);
  
  try {
    const newCatch = {
      _id: nextCatchId++,
      voyage: Number(req.body.voyage) || 0,
      vessel: Number(req.body.vessel) || 0,
      fishType: req.body.fishType || '',
      weight: Number(req.body.weight) || 0,
      quality: req.body.quality || 'standard',
      pricePerKg: FISH_PRICES[req.body.fishType] || 300,
      catchDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    catches.push(newCatch);
    saveAllData(); // Сохраняем данные
    
    const catchWithDetails = {
      ...newCatch,
      voyage: voyages.find(v => v._id === newCatch.voyage) || null,
      vessel: vessels.find(v => v._id === newCatch.vessel) || null
    };
    
    res.status(201).json(catchWithDetails);
  } catch (error) {
    res.status(400).json({ message: 'Ошибка при создании улова: ' + error.message });
  }
});

// Обновить улов
app.put('/api/catches/:id', (req, res) => {
  const catchId = parseInt(req.params.id);
  const index = catches.findIndex(c => c._id === catchId);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Улов не найден' });
  }
  
  catches[index] = {
    ...catches[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  saveAllData(); // Сохраняем данные
  
  const catchWithDetails = {
    ...catches[index],
    voyage: voyages.find(v => v._id === catches[index].voyage) || null,
    vessel: vessels.find(v => v._id === catches[index].vessel) || null
  };
  
  res.json(catchWithDetails);
});

// Удалить улов
app.delete('/api/catches/:id', (req, res) => {
  const catchId = parseInt(req.params.id);
  const index = catches.findIndex(c => c._id === catchId);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Улов не найден' });
  }
  
  catches.splice(index, 1);
  saveAllData(); // Сохраняем данные
  
  res.json({ message: 'Улов удален' });
});

// Статистика по рейсу
app.get('/api/voyages/:id/stats', (req, res) => {
  const voyageId = parseInt(req.params.id);
  const voyageCatches = catches.filter(c => c.voyage === voyageId);
  
  const totalWeight = voyageCatches.reduce((sum, item) => sum + item.weight, 0);
  const totalValue = voyageCatches.reduce((sum, item) => sum + (item.weight * item.pricePerKg), 0);
  
  res.json({
    totalCatches: voyageCatches.length,
    totalWeight,
    totalValue
  });
});

// Тестовый роут для проверки сервера
app.get('/api/test', (req, res) => {
  res.json({ message: 'Сервер работает!', timestamp: new Date().toISOString() });
});

// Запуск сервера
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
console.log('Доступные эндпоинты:');
console.log('GET  /api/test - Проверка сервера');
console.log('GET  /api/vessels - Все суда');
console.log('POST /api/vessels - Добавить судно');
console.log('PUT  /api/vessels/:id - Обновить судно');
console.log('DEL  /api/vessels/:id - Удалить судно');
console.log('GET  /api/voyages - Все рейсы');
console.log('POST /api/voyages - Добавить рейс');
console.log('PUT  /api/voyages/:id - Обновить рейс'); // ★ ДОБАВЬТЕ ★
console.log('PUT  /api/voyages/:id/complete - Завершить рейс');
console.log('PUT  /api/voyages/:id/cancel - Отменить рейс'); // ★ ДОБАВЬТЕ ★
console.log('DEL  /api/voyages/:id - Удалить рейс');
console.log('GET  /api/catches/voyage/:id - Уловы по рейсу');
console.log('POST /api/catches - Добавить улов');
console.log('PUT  /api/catches/:id - Обновить улов');
console.log('DEL  /api/catches/:id - Удалить улов');
console.log('GET  /api/voyages/:id/stats - Статистика рейса');
console.log('=================================');
});