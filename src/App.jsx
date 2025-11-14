import React, { useState } from 'react';
import './App.css';
import TareasManager from './TareasManager';
import ClimaManager from './ClimaManager';
import PrioridadManager from './PrioridadManager';

function App() {
    const [activeTab, setActiveTab] = useState('tareas');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'tareas':
                return <TareasManager />;
            case 'prioridades':
                return <PrioridadManager />;
            case 'climas':
                return <ClimaManager />;
            default:
                return <TareasManager />;
        }
    };

    return (
        <div className="App">
            <h1>🤖 Asistente Inteligente de Tareas</h1>

            <nav>
                <button
                    className={activeTab === 'tareas' ? 'active' : ''}
                    onClick={() => setActiveTab('tareas')}>
                    Planificación y Tareas
                </button>
                <button
                    className={activeTab === 'prioridades' ? 'active' : ''}
                    onClick={() => setActiveTab('prioridades')}>
                    Gestionar Prioridades
                </button>
                <button
                    className={activeTab === 'climas' ? 'active' : ''}
                    onClick={() => setActiveTab('climas')}>
                    Gestionar Climas
                </button>
            </nav>

            <main>
                {renderTabContent()}
            </main>
        </div>
    );
}

export default App;