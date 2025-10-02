import React, { useState, useEffect } from 'react';
import { vesselAPI } from '../services/api';
import './VesselForm.css';

const VesselForm = ({ vessel, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    capacity: '',
    power: '',
    registrationNumber: '',
    status: 'active'
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (vessel) {
      setFormData({
        name: vessel.name,
        type: vessel.type,
        capacity: vessel.capacity,
        power: vessel.power,
        registrationNumber: vessel.registrationNumber,
        status: vessel.status
      });
    }
  }, [vessel]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Название обязательно';
    if (!formData.type.trim()) newErrors.type = 'Тип судна обязателен';
    if (!formData.capacity || formData.capacity <= 0) newErrors.capacity = 'Вместимость должна быть положительным числом';
    if (!formData.power || formData.power <= 0) newErrors.power = 'Мощность должна быть положительным числом';
    if (!formData.registrationNumber.trim()) newErrors.registrationNumber = 'Регистрационный номер обязателен';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const dataToSend = {
        ...formData,
        capacity: Number(formData.capacity),
        power: Number(formData.power)
      };

      if (vessel) {
        await vesselAPI.update(vessel._id, dataToSend);
      } else {
        await vesselAPI.create(dataToSend);
      }
      
      onSave();
    } catch (error) {
      console.error('Ошибка при сохранении судна:', error);
      alert('Ошибка при сохранении судна: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="vessel-form-overlay">
      <div className="vessel-form">
        <h2>{vessel ? 'Редактировать судно' : 'Добавить новое судно'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Название судна *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Тип судна *</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className={errors.type ? 'error' : ''}
            >
              <option value="">Выберите тип</option>
              <option value="траулер">Траулер</option>
              <option value="сейнер">Сейнер</option>
              <option value="ярусник">Ярусник</option>
              <option value="краболов">Краболов</option>
              <option value="рефрижератор">Рефрижератор</option>
            </select>
            {errors.type && <span className="error-text">{errors.type}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Вместимость (тонн) *</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="0"
                step="0.1"
                className={errors.capacity ? 'error' : ''}
              />
              {errors.capacity && <span className="error-text">{errors.capacity}</span>}
            </div>

            <div className="form-group">
              <label>Мощность (л.с.) *</label>
              <input
                type="number"
                name="power"
                value={formData.power}
                onChange={handleChange}
                min="0"
                className={errors.power ? 'error' : ''}
              />
              {errors.power && <span className="error-text">{errors.power}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Регистрационный номер *</label>
            <input
              type="text"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleChange}
              className={errors.registrationNumber ? 'error' : ''}
            />
            {errors.registrationNumber && <span className="error-text">{errors.registrationNumber}</span>}
          </div>

          <div className="form-group">
            <label>Статус</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="active">Активно</option>
              <option value="maintenance">На обслуживании</option>
              <option value="inactive">Неактивно</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {vessel ? 'Обновить' : 'Создать'}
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

export default VesselForm;