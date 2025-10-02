import React, { useState, useEffect } from 'react';
import { voyageAPI } from '../services/api';
import './VoyageForm.css';

const VoyageForm = ({ voyage, vessels, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    vessel: '',
    captainName: '',
    startDate: '',
    fishingZone: '',
    plannedDuration: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (voyage) {
      setFormData({
        vessel: voyage.vessel._id,
        captainName: voyage.captainName,
        startDate: voyage.startDate.split('T')[0],
        fishingZone: voyage.fishingZone,
        plannedDuration: voyage.plannedDuration
      });
    }
  }, [voyage]);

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
    if (!formData.vessel) newErrors.vessel = 'Выберите судно';
    if (!formData.captainName.trim()) newErrors.captainName = 'Имя капитана обязательно';
    if (!formData.startDate) newErrors.startDate = 'Дата начала обязательна';
    if (!formData.fishingZone.trim()) newErrors.fishingZone = 'Район промысла обязателен';
    if (!formData.plannedDuration || formData.plannedDuration <= 0) {
      newErrors.plannedDuration = 'Продолжительность должна быть положительным числом';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const dataToSend = {
        ...formData,
        plannedDuration: Number(formData.plannedDuration),
        startDate: new Date(formData.startDate).toISOString()
      };

      if (voyage) {
        await voyageAPI.update(voyage._id, dataToSend);
      } else {
        await voyageAPI.create(dataToSend);
      }
      
      onSave();
    } catch (error) {
      console.error('Ошибка при сохранении рейса:', error);
      alert('Ошибка при сохранении рейса: ' + (error.response?.data?.message || error.message));
    }
  };

  const activeVessels = vessels.filter(vessel => vessel.status === 'active');

  return (
    <div className="voyage-form-overlay">
      <div className="voyage-form">
        <h2>{voyage ? 'Редактировать рейс' : 'Создать новый рейс'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Судно *</label>
            <select
              name="vessel"
              value={formData.vessel}
              onChange={handleChange}
              className={errors.vessel ? 'error' : ''}
            >
              <option value="">Выберите судно</option>
              {activeVessels.map(vessel => (
                <option key={vessel._id} value={vessel._id}>
                  {vessel.name} ({vessel.registrationNumber})
                </option>
              ))}
            </select>
            {errors.vessel && <span className="error-text">{errors.vessel}</span>}
          </div>

          <div className="form-group">
            <label>Капитан *</label>
            <input
              type="text"
              name="captainName"
              value={formData.captainName}
              onChange={handleChange}
              className={errors.captainName ? 'error' : ''}
            />
            {errors.captainName && <span className="error-text">{errors.captainName}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Дата начала *</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className={errors.startDate ? 'error' : ''}
              />
              {errors.startDate && <span className="error-text">{errors.startDate}</span>}
            </div>

            <div className="form-group">
              <label>Продолжительность (дни) *</label>
              <input
                type="number"
                name="plannedDuration"
                value={formData.plannedDuration}
                onChange={handleChange}
                min="1"
                className={errors.plannedDuration ? 'error' : ''}
              />
              {errors.plannedDuration && <span className="error-text">{errors.plannedDuration}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Район промысла *</label>
            <select
              name="fishingZone"
              value={formData.fishingZone}
              onChange={handleChange}
              className={errors.fishingZone ? 'error' : ''}
            >
              <option value="">Выберите район</option>
              <option value="Баренцево море">Баренцево море</option>
              <option value="Балтийское море">Балтийское море</option>
              <option value="Охотское море">Охотское море</option>
              <option value="Японское море">Японское море</option>
              <option value="Северная Атлантика">Северная Атлантика</option>
            </select>
            {errors.fishingZone && <span className="error-text">{errors.fishingZone}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {voyage ? 'Обновить' : 'Создать'}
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

export default VoyageForm;