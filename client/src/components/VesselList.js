import React from 'react';
import './VesselList.css';

const VesselList = ({ vessels, onEdit, onDelete }) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { class: 'status-active', text: 'Активно' },
      maintenance: { class: 'status-maintenance', text: 'Обслуживание' },
      inactive: { class: 'status-inactive', text: 'Неактивно' }
    };
    
    const config = statusConfig[status] || statusConfig.inactive;
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  return (
    <div className="vessel-list">
      <h2>Список судов</h2>
      {vessels.length === 0 ? (
        <p className="no-data">Нет добавленных судов</p>
      ) : (
        <div className="vessels-grid">
          {vessels.map(vessel => (
            <div key={vessel._id} className="vessel-card">
              <div className="vessel-header">
                <h3>{vessel.name}</h3>
                {getStatusBadge(vessel.status)}
              </div>
              
              <div className="vessel-details">
                <div className="detail">
                  <span className="label">Тип:</span>
                  <span className="value">{vessel.type}</span>
                </div>
                <div className="detail">
                  <span className="label">Вместимость:</span>
                  <span className="value">{vessel.capacity} тонн</span>
                </div>
                <div className="detail">
                  <span className="label">Мощность:</span>
                  <span className="value">{vessel.power} л.с.</span>
                </div>
                <div className="detail">
                  <span className="label">Рег. номер:</span>
                  <span className="value">{vessel.registrationNumber}</span>
                </div>
              </div>
              
              <div className="vessel-actions">
                <button 
                  className="btn-edit"
                  onClick={() => onEdit(vessel)}
                >
                  Редактировать
                </button>
                <button 
                  className="btn-delete"
                  onClick={() => onDelete(vessel._id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VesselList;