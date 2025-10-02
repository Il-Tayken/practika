import React from 'react';
import './VoyageList.css';

const VoyageList = ({ voyages, onEdit, onComplete, onCancel, onViewCatches, onDelete }) => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      planned: { class: 'status-planned', text: 'Запланирован' },
      active: { class: 'status-active', text: 'В пути' },
      completed: { class: 'status-completed', text: 'Завершен' },
      cancelled: { class: 'status-cancelled', text: 'Отменен' }
    };
    
    const config = statusConfig[status] || statusConfig.planned;
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Не указана';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  // Функция для безопасного получения имени судна
  const getVesselName = (voyage) => {
    if (!voyage.vessel) return 'Судно не найдено';
    return voyage.vessel.name || 'Без названия';
  };

  // Функция для безопасного получения регистрационного номера
  const getVesselRegistration = (voyage) => {
    if (!voyage.vessel) return '';
    return voyage.vessel.registrationNumber || '';
  };

  // Проверяем, можно ли удалить рейс
  const canDeleteVoyage = (voyage) => {
    return voyage.status === 'completed' || 
           voyage.status === 'cancelled' || 
           !voyage.vessel ||
           voyage.vessel.name === 'Судно удалено';
  };

  // Проверяем, можно ли отменить рейс
  const canCancelVoyage = (voyage) => {
    return voyage.status === 'planned' || voyage.status === 'active';
  };

  // Проверяем, можно ли завершить рейс
  const canCompleteVoyage = (voyage) => {
    return voyage.status === 'planned' || voyage.status === 'active';
  };

  return (
    <div className="voyage-list">
      <h2>Рейсы судов</h2>
      {!voyages || voyages.length === 0 ? (
        <p className="no-data">Нет созданных рейсов</p>
      ) : (
        <div className="voyages-table">
          <table>
            <thead>
              <tr>
                <th>Судно</th>
                <th>Капитан</th>
                <th>Дата начала</th>
                <th>Район</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {voyages.map(voyage => (
                <tr key={voyage._id}>
                  <td>
                    <strong>{getVesselName(voyage)}</strong>
                    {getVesselRegistration(voyage) && (
                      <>
                        <br />
                        <small>{getVesselRegistration(voyage)}</small>
                      </>
                    )}
                  </td>
                  <td>{voyage.captainName || 'Не указан'}</td>
                  <td>{formatDate(voyage.startDate)}</td>
                  <td>{voyage.fishingZone || 'Не указан'}</td>
                  <td>{getStatusBadge(voyage.status)}</td>
                  <td>
                    <div className="action-buttons">
                      {/* Редактирование - только для незавершенных рейсов */}
                      {(voyage.status === 'planned' || voyage.status === 'active') && onEdit && (
                        <button 
                          className="btn-edit"
                          onClick={() => onEdit(voyage)}
                          title="Редактировать"
                        >
                          Ред.
                        </button>
                      )}
                      
                      {/* Завершение - только для запланированных и активных рейсов */}
                      {canCompleteVoyage(voyage) && onComplete && (
                        <button 
                          className="btn-complete"
                          onClick={() => onComplete(voyage._id)}
                          title="Завершить рейс"
                        >
                          Завершить
                        </button>
                      )}
                      
                      {/* Отмена - только для запланированных и активных рейсов */}
                      {canCancelVoyage(voyage) && onCancel && (
                        <button 
                          className="btn-cancel"
                          onClick={() => onCancel(voyage._id)}
                          title="Отменить рейс"
                        >
                          Отмена
                        </button>
                      )}
                      
                      {/* Просмотр уловов - для всех рейсов */}
                      {onViewCatches && (
                        <button 
                          className="btn-catches"
                          onClick={() => onViewCatches(voyage)}
                          title="Просмотреть уловы"
                        >
                          Улов
                        </button>
                      )}
                      
                      {/* Удаление - только для завершенных, отмененных или рейсов без судна */}
                      {canDeleteVoyage(voyage) && onDelete && (
                        <button 
                          className="btn-delete"
                          onClick={() => onDelete(voyage._id)}
                          title="Удалить рейс"
                        >
                          Удалить
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VoyageList;