import React, { useState, useEffect } from 'react';
import { catchAPI } from '../services/api';
import VoyageStats from './VoyageStats';
import './CatchList.css';

const CatchList = ({ voyage, onAddCatch, onEditCatch, onDeleteCatch }) => {
  const [catches, setCatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list'); // 'list' или 'stats'

  useEffect(() => {
    if (voyage && voyage._id) {
      loadCatches();
    } else {
      setLoading(false);
    }
  }, [voyage]);

  const loadCatches = async () => {
    try {
      setLoading(true);
      const response = await catchAPI.getByVoyage(voyage._id);
      setCatches(response.data || []);
    } catch (error) {
      console.error('Ошибка при загрузке уловов:', error);
      setCatches([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Не указана';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('ru-RU') + ' руб';
  };

  const getTotalStats = () => {
    if (!catches || catches.length === 0) {
      return { totalWeight: 0, totalValue: 0 };
    }
    
    const totalWeight = catches.reduce((sum, item) => sum + (item.weight || 0), 0);
    const totalValue = catches.reduce((sum, item) => sum + ((item.weight || 0) * (item.pricePerKg || 0)), 0);
    
    return { totalWeight, totalValue };
  };

  // Функция для безопасного получения имени судна
  const getVesselName = () => {
    if (!voyage || !voyage.vessel) return 'Судно не найдено';
    return voyage.vessel.name || 'Без названия';
  };

  const { totalWeight, totalValue } = getTotalStats();

  if (loading) {
    return <div className="loading">Загрузка уловов...</div>;
  }

  if (!voyage) {
    return <div className="no-data">Рейс не выбран</div>;
  }

  return (
    <div className="catch-list">
      <div className="catch-header">
        <h2>Улов рейса {getVesselName()}</h2>
        <div className="catch-actions">
          <button className="btn-primary" onClick={onAddCatch}>
            Добавить улов
          </button>
          {/* Кнопка переключения между списком и статистикой */}
          <div className="view-tabs">
            <button 
              className={`tab-button ${activeTab === 'list' ? 'active' : ''}`}
              onClick={() => setActiveTab('list')}
            >
              📋 Список уловов
            </button>
            <button 
              className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
              onClick={() => setActiveTab('stats')}
            >
              📊 Статистика рейса
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'stats' ? (
        <VoyageStats voyage={voyage} catches={catches} />
      ) : (
        <>
          <div className="catch-stats">
            <div className="stat-card">
              <h3>Общий вес</h3>
              <p className="stat-value">{totalWeight.toLocaleString('ru-RU')} кг</p>
            </div>
            <div className="stat-card">
              <h3>Общая стоимость</h3>
              <p className="stat-value">{formatCurrency(totalValue)}</p>
            </div>
            <div className="stat-card">
              <h3>Количество записей</h3>
              <p className="stat-value">{catches.length}</p>
            </div>
          </div>

          {catches.length === 0 ? (
            <p className="no-data">Нет данных об уловах для этого рейса</p>
          ) : (
            <div className="catches-table">
              <table>
                <thead>
                  <tr>
                    <th>Тип</th>
                    <th>Вес (кг)</th>
                    <th>Цена за кг</th>
                    <th>Стоимость</th>
                    <th>Качество</th>
                    <th>Дата</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {catches.map(catchItem => (
                    <tr key={catchItem._id}>
                      <td>
                        <strong>{getFishTypeLabel(catchItem.fishType)}</strong>
                      </td>
                      <td>{(catchItem.weight || 0).toLocaleString('ru-RU')}</td>
                      <td>{formatCurrency(catchItem.pricePerKg || 0)}</td>
                      <td className="total-value">
                        {formatCurrency((catchItem.weight || 0) * (catchItem.pricePerKg || 0))}
                      </td>
                      <td>
                        <span className={`quality-badge quality-${catchItem.quality || 'standard'}`}>
                          {getQualityLabel(catchItem.quality)}
                        </span>
                      </td>
                      <td>{formatDate(catchItem.catchDate)}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-edit"
                            onClick={() => onEditCatch(catchItem)}
                          >
                            Ред.
                          </button>
                          <button 
                            className="btn-delete"
                            onClick={() => onDeleteCatch(catchItem._id)}
                          >
                            Уд.
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Вспомогательные функции
const getFishTypeLabel = (fishType) => {
  const labels = {
    'salmon': 'Лосось',
    'cod': 'Треска',
    'herring': 'Сельдь',
    'mackerel': 'Скумбрия',
    'tuna': 'Тунец',
    'halibut': 'Палтус',
    'crab': 'Краб',
    'shrimp': 'Креветки'
  };
  return labels[fishType] || fishType || 'Неизвестный тип';
};

const getQualityLabel = (quality) => {
  const labels = {
    'premium': 'Премиум',
    'standard': 'Стандарт',
    'commercial': 'Коммерческий'
  };
  return labels[quality] || quality || 'Стандарт';
};

export default CatchList;