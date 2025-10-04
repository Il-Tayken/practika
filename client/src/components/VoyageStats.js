import React from 'react';
import './VoyageStats.css';

const VoyageStats = ({ voyage, catches }) => {
  if (!voyage || !catches || catches.length === 0) {
    return (
      <div className="voyage-stats">
        <div className="no-data">Нет данных для отображения статистики</div>
      </div>
    );
  }

  // Расчет общей статистики
  const totalWeight = catches.reduce((sum, item) => sum + (item.weight || 0), 0);
  const totalValue = catches.reduce((sum, item) => sum + ((item.weight || 0) * (item.pricePerKg || 0)), 0);
  const averageWeight = catches.length > 0 ? totalWeight / catches.length : 0;

  // Статистика по видам рыбы
  const fishTypesStats = catches.reduce((acc, item) => {
    const fishType = item.fishType || 'неизвестно';
    if (!acc[fishType]) {
      acc[fishType] = { weight: 0, value: 0, count: 0 };
    }
    acc[fishType].weight += item.weight || 0;
    acc[fishType].value += (item.weight || 0) * (item.pricePerKg || 0);
    acc[fishType].count += 1;
    return acc;
  }, {});

  // Статистика по качеству
  const qualityStats = catches.reduce((acc, item) => {
    const quality = item.quality || 'standard';
    if (!acc[quality]) {
      acc[quality] = { weight: 0, count: 0 };
    }
    acc[quality].weight += item.weight || 0;
    acc[quality].count += 1;
    return acc;
  }, {});

  // Статистика по датам
  const dateStats = catches.reduce((acc, item) => {
    const date = new Date(item.catchDate).toLocaleDateString('ru-RU');
    if (!acc[date]) {
      acc[date] = { weight: 0, count: 0 };
    }
    acc[date].weight += item.weight || 0;
    acc[date].count += 1;
    return acc;
  }, {});

  // Функции для форматирования
  const formatWeight = (weight) => `${weight.toLocaleString('ru-RU')} кг`;
  const formatCurrency = (amount) => `${amount.toLocaleString('ru-RU')} ₽`;
  const formatPercentage = (part, total) => total > 0 ? ((part / total) * 100).toFixed(1) : 0;

  // Функция для создания прогресс-бара
  const renderProgressBar = (percentage, width = 200) => {
    return (
      <div className="progress-bar" style={{ width: `${width}px` }}>
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    );
  };

  // Функция для получения русскоязычных названий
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
    return labels[fishType] || fishType;
  };

  const getQualityLabel = (quality) => {
    const labels = {
      'premium': 'Премиум',
      'standard': 'Стандарт',
      'commercial': 'Коммерческий'
    };
    return labels[quality] || quality;
  };

  return (
    <div className="voyage-stats">
      <div className="stats-header">
        <h2>Статистика рейса "{voyage.vessel?.name || 'Неизвестно'}"</h2>
        <div className="voyage-info">
          <span>Капитан: {voyage.captainName || 'Не указан'}</span>
          <span>Район: {voyage.fishingZone || 'Не указан'}</span>
          <span>Статус: {voyage.status === 'completed' ? 'Завершен' : 'Активен'}</span>
        </div>
      </div>

      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-value">{formatWeight(totalWeight)}</div>
            <div className="stat-label">Общий улов</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-value">{formatWeight(averageWeight)}</div>
            <div className="stat-label">Средний вес</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-value">{formatCurrency(totalValue)}</div>
            <div className="stat-label">Общая стоимость</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-value">{catches.length}</div>
            <div className="stat-label">Записей об уловах</div>
          </div>
        </div>
      </div>

      {/* Распределение по видам рыбы */}
      <div className="stats-section">
        <h3>Распределение по видам рыбы</h3>
        <div className="distribution-list">
          {Object.entries(fishTypesStats)
            .sort(([,a], [,b]) => b.weight - a.weight)
            .map(([fishType, stats]) => {
              const percentage = formatPercentage(stats.weight, totalWeight);
              return (
                <div key={fishType} className="distribution-item">
                  <div className="distribution-header">
                    <span className="distribution-label">
                      {getFishTypeLabel(fishType)} ({formatWeight(stats.weight)})
                    </span>
                    <span className="distribution-percentage">{percentage}%</span>
                  </div>
                  {renderProgressBar(percentage)}
                </div>
              );
            })}
        </div>
      </div>

      {/* Распределение по сортам */}
      <div className="stats-section">
        <h3>Распределение по сортам</h3>
        <div className="distribution-list">
          {Object.entries(qualityStats)
            .sort(([,a], [,b]) => b.weight - a.weight)
            .map(([quality, stats]) => {
              const percentage = formatPercentage(stats.weight, totalWeight);
              return (
                <div key={quality} className="distribution-item">
                  <div className="distribution-header">
                    <span className="distribution-label">
                      {getQualityLabel(quality)} ({formatWeight(stats.weight)})
                    </span>
                    <span className="distribution-percentage">{percentage}%</span>
                  </div>
                  {renderProgressBar(percentage)}
                </div>
              );
            })}
        </div>
      </div>

      {/* Ежедневная динамика */}
      <div className="stats-section">
        <h3>Ежедневная динамика</h3>
        <div className="daily-stats">
          {Object.entries(dateStats)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .map(([date, stats]) => {
              const percentage = formatPercentage(stats.weight, totalWeight);
              const maxDailyWeight = Math.max(...Object.values(dateStats).map(s => s.weight));
              const barWidth = (stats.weight / maxDailyWeight) * 100;
              
              return (
                <div key={date} className="daily-item">
                  <span className="daily-date">{date}:</span>
                  <div className="daily-bar-container">
                    <div 
                      className="daily-bar" 
                      style={{ width: `${barWidth}%` }}
                    ></div>
                    <span className="daily-weight">{formatWeight(stats.weight)}</span>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Дополнительная информация */}
      <div className="stats-footer">
        <div className="additional-info">
          <strong>Дополнительная информация:</strong>
          <ul>
            <li>Всего видов рыбы: {Object.keys(fishTypesStats).length}</li>
            <li>Период уловов: {Object.keys(dateStats).length} дней</li>
            <li>Категории качества: {Object.keys(qualityStats).length}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VoyageStats;