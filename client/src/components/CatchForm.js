import React, { useState, useEffect } from 'react';
import { catchAPI } from '../services/api';
import './CatchForm.css';

const CatchForm = ({ catchItem, voyage, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    fishType: '',
    weight: '',
    quality: 'standard'
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (catchItem) {
      setFormData({
        fishType: catchItem.fishType,
        weight: catchItem.weight,
        quality: catchItem.quality
      });
    }
  }, [catchItem]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fishType) newErrors.fishType = 'Выберите тип рыбы';
    if (!formData.weight || formData.weight <= 0) {
      newErrors.weight = 'Вес должен быть положительным числом';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) return;

  // Проверяем, что voyage существует
  if (!voyage || !voyage._id) {
    alert('Ошибка: рейс не выбран');
    return;
  }

  try {
    const dataToSend = {
      ...formData,
      weight: Number(formData.weight),
      voyage: voyage._id,
      vessel: voyage.vessel?._id || voyage.vessel 
    };

    if (catchItem) {
      await catchAPI.update(catchItem._id, dataToSend);
    } else {
      await catchAPI.create(dataToSend);
    }
    
    onSave();
  } catch (error) {
    console.error('Ошибка при сохранении улова:', error);
    alert('Ошибка при сохранении улова: ' + (error.response?.data?.message || error.message));
  }
};

  const fishTypes = [
    { value: 'salmon', label: 'Лосось', price: 450 },
    { value: 'cod', label: 'Треска', price: 320 },
    { value: 'herring', label: 'Сельдь', price: 180 },
    { value: 'mackerel', label: 'Скумбрия', price: 280 },
    { value: 'tuna', label: 'Тунец', price: 800 },
    { value: 'halibut', label: 'Палтус', price: 650 },
    { value: 'crab', label: 'Краб', price: 1200 },
    { value: 'shrimp', label: 'Креветки', price: 950 }
  ];

  const selectedFish = fishTypes.find(fish => fish.value === formData.fishType);
  const estimatedValue = selectedFish && formData.weight ? formData.weight * selectedFish.price : 0;

  return (
    <div className="catch-form-overlay">
      <div className="catch-form">
        <h2>
          {catchItem ? 'Редактировать улов' : 'Добавить улов'} 
          {voyage && ` - ${voyage.vessel.name}`}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Тип рыбы/морепродукта *</label>
            <select
              name="fishType"
              value={formData.fishType}
              onChange={handleChange}
              className={errors.fishType ? 'error' : ''}
            >
              <option value="">Выберите тип</option>
              {fishTypes.map(fish => (
                <option key={fish.value} value={fish.value}>
                  {fish.label} ({fish.price} руб/кг)
                </option>
              ))}
            </select>
            {errors.fishType && <span className="error-text">{errors.fishType}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Вес (кг) *</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                min="0"
                step="0.1"
                className={errors.weight ? 'error' : ''}
              />
              {errors.weight && <span className="error-text">{errors.weight}</span>}
            </div>

            <div className="form-group">
              <label>Качество</label>
              <select
                name="quality"
                value={formData.quality}
                onChange={handleChange}
              >
                <option value="premium">Премиум</option>
                <option value="standard">Стандарт</option>
                <option value="commercial">Коммерческий</option>
              </select>
            </div>
          </div>

          {selectedFish && formData.weight && (
            <div className="price-estimate">
              <h4>Расчет стоимости:</h4>
              <div className="price-details">
                <div className="price-row">
                  <span>Цена за кг:</span>
                  <span>{selectedFish.price} руб</span>
                </div>
                <div className="price-row">
                  <span>Вес:</span>
                  <span>{formData.weight} кг</span>
                </div>
                <div className="price-row total">
                  <span>Общая стоимость:</span>
                  <span>{estimatedValue.toLocaleString('ru-RU')} руб</span>
                </div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {catchItem ? 'Обновить' : 'Добавить'}
            </button>
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CatchForm;