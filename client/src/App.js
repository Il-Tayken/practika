import React, { useState, useEffect } from 'react';
import { vesselAPI, voyageAPI, catchAPI } from './services/api'; // Убедитесь, что catchAPI импортирован
import Header from './components/Header';
import VesselForm from './components/VesselForm';
import VesselList from './components/VesselList';
import VoyageForm from './components/VoyageForm';
import VoyageList from './components/VoyageList';
import CatchForm from './components/CatchForm';
import CatchList from './components/CatchList';
import './App.css';

function App() {
  // Состояния
  const [vessels, setVessels] = useState([]);
  const [voyages, setVoyages] = useState([]);
  const [activeTab, setActiveTab] = useState('vessels');
  const [showVesselForm, setShowVesselForm] = useState(false);
  const [showVoyageForm, setShowVoyageForm] = useState(false);
  const [showCatchForm, setShowCatchForm] = useState(false);
  const [selectedVessel, setSelectedVessel] = useState(null);
  const [selectedVoyage, setSelectedVoyage] = useState(null);
  const [selectedCatch, setSelectedCatch] = useState(null);
  const [catchVoyage, setCatchVoyage] = useState(null);

  // Загрузка данных
  useEffect(() => {
    loadVessels();
    loadVoyages();
  }, []);

  const loadVessels = async () => {
    try {
      console.log('🔄 Загрузка судов...');
      const response = await vesselAPI.getAll();
      setVessels(response.data || []);
      console.log('✅ Судна загружены:', response.data?.length || 0);
    } catch (error) {
      console.error('❌ Ошибка при загрузке судов:', error);
      setVessels([]);
    }
  };

  const loadVoyages = async () => {
    try {
      console.log('🔄 Загрузка рейсов...');
      const response = await voyageAPI.getAll();
      setVoyages(response.data || []);
      console.log('✅ Рейсы загружены:', response.data?.length || 0);
    } catch (error) {
      console.error('❌ Ошибка при загрузке рейсов:', error);
      setVoyages([]);
    }
  };

  // Обработчики для судов
  const handleAddVessel = () => {
    setSelectedVessel(null);
    setShowVesselForm(true);
  };

  const handleEditVessel = (vessel) => {
    setSelectedVessel(vessel);
    setShowVesselForm(true);
  };

  const handleDeleteVessel = async (vesselId) => {
    if (window.confirm('Вы уверены, что хотите удалить это судно?')) {
      try {
        await vesselAPI.delete(vesselId);
        loadVessels();
        alert('Судно успешно удалено');
      } catch (error) {
        alert('Ошибка при удалении судна: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleSaveVessel = () => {
    setShowVesselForm(false);
    setSelectedVessel(null);
    loadVessels();
  };

  // Обработчики для рейсов
  const handleAddVoyage = () => {
    setSelectedVoyage(null);
    setShowVoyageForm(true);
  };

  const handleEditVoyage = (voyage) => {
    setSelectedVoyage(voyage);
    setShowVoyageForm(true);
  };

  const handleCompleteVoyage = async (voyageId) => {
    if (window.confirm('Вы уверены, что хотите завершить этот рейс?')) {
      try {
        await voyageAPI.complete(voyageId);
        loadVoyages();
        alert('Рейс успешно завершен');
      } catch (error) {
        alert('Ошибка при завершении рейса: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  // ★ ДОБАВЛЕННАЯ ФУНКЦИЯ ★
  const handleCancelVoyage = async (voyageId) => {
    if (window.confirm('Вы уверены, что хотите отменить этот рейс?')) {
      try {
        await voyageAPI.cancel(voyageId);
        loadVoyages();
        alert('Рейс успешно отменен');
      } catch (error) {
        alert('Ошибка при отмене рейса: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleDeleteVoyage = async (voyageId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот рейс?')) {
      try {
        await voyageAPI.delete(voyageId);
        loadVoyages();
        
        if (catchVoyage && catchVoyage._id === voyageId) {
          setCatchVoyage(null);
          setActiveTab('voyages');
        }
        
        alert('Рейс успешно удален');
      } catch (error) {
        alert('Ошибка при удалении рейса: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleSaveVoyage = () => {
    setShowVoyageForm(false);
    setSelectedVoyage(null);
    loadVoyages();
  };

  // Обработчики для уловов
  const handleViewCatches = (voyage) => {
    setCatchVoyage(voyage);
    setActiveTab('catches');
  };

  const handleAddCatch = () => {
    setSelectedCatch(null);
    setShowCatchForm(true);
  };

  const handleEditCatch = (catchItem) => {
    setSelectedCatch(catchItem);
    setShowCatchForm(true);
  };

  const handleDeleteCatch = async (catchId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту запись об улове?')) {
      try {
        await catchAPI.delete(catchId);
        setCatchVoyage({...catchVoyage});
        alert('Улов успешно удален');
      } catch (error) {
        alert('Ошибка при удалении улова: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleSaveCatch = () => {
    setShowCatchForm(false);
    setSelectedCatch(null);
    setCatchVoyage({...catchVoyage});
  };

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        {/* Навигация */}
        <nav className="tabs">
          <button 
            className={activeTab === 'vessels' ? 'active' : ''}
            onClick={() => setActiveTab('vessels')}
          >
            Судна
          </button>
          <button 
            className={activeTab === 'voyages' ? 'active' : ''}
            onClick={() => setActiveTab('voyages')}
          >
            Рейсы
          </button>
          <button 
            className={activeTab === 'catches' ? 'active' : ''}
            onClick={() => setActiveTab('catches')}
            disabled={!catchVoyage}
          >
            Улов {catchVoyage && `(${catchVoyage.vessel?.name})`}
          </button>
        </nav>

        {/* Кнопки действий */}
        <div className="action-buttons">
          {activeTab === 'vessels' && (
            <button className="btn-primary" onClick={handleAddVessel}>
              Добавить судно
            </button>
          )}
          {activeTab === 'voyages' && (
            <button 
              className="btn-primary" 
              onClick={handleAddVoyage}
              disabled={vessels.filter(v => v.status === 'active').length === 0}
            >
              Создать рейс
            </button>
          )}
          {activeTab === 'catches' && catchVoyage && (
            <button className="btn-primary" onClick={handleAddCatch}>
              Добавить улов
            </button>
          )}
        </div>

        {/* Контент */}
        <main className="main-content">
          {activeTab === 'vessels' && (
            <VesselList 
              vessels={vessels}
              onEdit={handleEditVessel}
              onDelete={handleDeleteVessel}
            />
          )}
          
          {activeTab === 'voyages' && (
            <VoyageList 
              voyages={voyages}
              onEdit={handleEditVoyage}
              onComplete={handleCompleteVoyage}
              onCancel={handleCancelVoyage}  // ★ ДОБАВЛЕННЫЙ ПРОПС ★
              onViewCatches={handleViewCatches}
              onDelete={handleDeleteVoyage} 
              
            />
          )}
          
          {activeTab === 'catches' && catchVoyage && (
            <CatchList 
              voyage={catchVoyage}
              onAddCatch={handleAddCatch}
              onEditCatch={handleEditCatch}
              onDeleteCatch={handleDeleteCatch}
            />
          )}
        </main>
      </div>

      {/* Модальные окна */}
      {showVesselForm && (
        <VesselForm 
          vessel={selectedVessel}
          onSave={handleSaveVessel}
          onCancel={() => setShowVesselForm(false)}
        />
      )}

      {showVoyageForm && (
        <VoyageForm 
          voyage={selectedVoyage}
          vessels={vessels}
          onSave={handleSaveVoyage}
          onCancel={() => setShowVoyageForm(false)}
        />
      )}

      {showCatchForm && catchVoyage && (
        <CatchForm 
          catchItem={selectedCatch}
          voyage={catchVoyage}
          onSave={handleSaveCatch}
          onCancel={() => setShowCatchForm(false)}
        />
      )}
    </div>
  );
}

export default App;