import React, { useState, useEffect } from 'react';
import { 
  BarChart3, LayoutGrid, ClipboardCheck, Inbox, Calendar, LogOut, Shield, User, Briefcase, Settings 
} from 'lucide-react';

// Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import EisenhowerMatrix from './components/EisenhowerMatrix';
import AuditBlueprint from './components/AuditBlueprint';
import Collaboration from './components/Collaboration';
import DailyInput from './components/DailyInput';
import ScopeFilter from './components/ScopeFilter';
import SettingsView from './components/Settings';

// Data
import { initialTasks, generateDefaultDailyTransactions, userCredentials } from './data/mockData';

export default function App() {
  
  // Credentials State (Persisted in LocalStorage)
  const [credentials, setCredentials] = useState(() => {
    const saved = localStorage.getItem('mobeng_credentials');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed parsing credentials list, loading default mock credentials.", e);
      }
    }
    return userCredentials;
  });

  // 1. Authenticated User Session
  const [currentUser, setCurrentUser] = useState(() => {
    const savedSession = localStorage.getItem('mobeng_session');
    return savedSession ? JSON.parse(savedSession) : null;
  });

  // App Navigation Active Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Shared state for a task detail modal trigger
  const [taskToOpen, setTaskToOpen] = useState(null);

  // 2. Daily Transactions State (Persisted in LocalStorage, seeded from real report SPD data)
  const [dailyTransactions, setDailyTransactions] = useState(() => {
    const saved = localStorage.getItem('mobeng_transactions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed parsing transactions log, generating fresh seeds.", e);
      }
    }
    const freshSeed = generateDefaultDailyTransactions();
    localStorage.setItem('mobeng_transactions', JSON.stringify(freshSeed));
    return freshSeed;
  });

  // 3. Tasks State (Persisted in LocalStorage)
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('mobeng_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed parsing tasks list, loading default mock tasks.", e);
      }
    }
    return initialTasks;
  });

  // Scope filter states (based on logged in user's role)
  const [selectedStoreId, setSelectedStoreId] = useState('mobeng-harapan-indah');
  const [selectedArea, setSelectedArea] = useState('Prayogi');
  const [selectedRegion, setSelectedRegion] = useState('JKT');

  // Sync session, transactions, and tasks to LocalStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('mobeng_session', JSON.stringify(currentUser));
      
      // Auto-configure filters based on logged in user scope
      if (currentUser.role === 'SL') {
        setSelectedStoreId(currentUser.scope);
        setSelectedArea(currentUser.area);
        setSelectedRegion(currentUser.region);
      } else if (currentUser.role === 'AC') {
        setSelectedArea(currentUser.scope);
        setSelectedRegion(currentUser.region);
        // Default to first store in AC scope
        if (currentUser.scope === 'Prayogi') setSelectedStoreId('mobeng-harapan-indah');
        if (currentUser.scope === 'Fajar') setSelectedStoreId('mobeng-bsd');
        if (currentUser.scope === 'Indra') setSelectedStoreId('mobeng-gading-serpong');
        if (currentUser.scope === 'Daniel') setSelectedStoreId('mobeng-jemursari-sby');
      } else if (currentUser.role === 'RH') {
        setSelectedRegion(currentUser.scope);
        setSelectedArea(currentUser.scope === 'JKT' ? 'Prayogi' : 'Daniel');
        setSelectedStoreId(currentUser.scope === 'JKT' ? 'mobeng-harapan-indah' : 'mobeng-jemursari-sby');
      } else if (currentUser.role === 'SA') {
        setSelectedRegion('JKT');
        setSelectedArea('Prayogi');
        setSelectedStoreId('mobeng-harapan-indah');
      }
    } else {
      localStorage.removeItem('mobeng_session');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('mobeng_transactions', JSON.stringify(dailyTransactions));
  }, [dailyTransactions]);

  useEffect(() => {
    localStorage.setItem('mobeng_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('mobeng_credentials', JSON.stringify(credentials));
  }, [credentials]);

  const handleLoginSuccess = (userSession) => {
    setCurrentUser(userSession);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mobeng_session');
  };

  const handleViewTaskDetail = (task) => {
    setTaskToOpen(task);
    setActiveTab('matrix');
  };

  const handleCloseTaskDetail = () => {
    setTaskToOpen(null);
  };


  // If not logged in, render the login page gatekeeper
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} credentials={credentials} />;
  }

  const getRoleIcon = (role) => {
    if (role === 'SA') return <Shield size={16} style={{ color: '#a5b4fc' }} />;
    if (role === 'RH') return <Shield size={16} style={{ color: 'var(--q1-color)' }} />;
    if (role === 'AC') return <User size={16} style={{ color: 'var(--accent-blue)' }} />;
    return <Briefcase size={16} style={{ color: 'var(--accent-teal)' }} />;
  };

  const getRoleLabel = (role) => {
    if (role === 'SA') return 'Super Admin';
    if (role === 'RH') return 'Regional Head';
    if (role === 'AC') return 'Area Coordinator';
    return 'Store Leader';
  };

  return (
    <div className="app-container">
      
      {/* Premium Navigation Header */}
      <nav className="top-nav">
        <div className="brand-section">
          <div className="brand-logo">M</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="brand-name">MOBENG COCKPIT</span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.1em', fontWeight: '700', textTransform: 'uppercase' }}>
              Management Cockpit v2.0
            </span>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="view-tabs" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 size={18} />
            Dasbor KPI
          </button>
          
          <button 
            className={`tab-btn ${activeTab === 'matrix' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('matrix');
              setTaskToOpen(null);
            }}
          >
            <LayoutGrid size={18} />
            Matriks Eisenhower
          </button>
          
          <button 
            className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            <ClipboardCheck size={18} />
            Audit Blueprint
          </button>
          
          <button 
            className={`tab-btn ${activeTab === 'collab' ? 'active' : ''}`}
            onClick={() => setActiveTab('collab')}
          >
            <Inbox size={18} />
            Portal Review
          </button>

          {/* Daily Input Tab (Only visible to Store Leader SL) */}
          {currentUser.role === 'SL' && (
            <button 
              className={`tab-btn ${activeTab === 'daily-input' ? 'active' : ''}`}
              onClick={() => setActiveTab('daily-input')}
            >
              <Calendar size={18} />
              Input Harian
            </button>
          )}

          {/* Settings Tab */}
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={18} />
            Pengaturan
          </button>
        </div>

        {/* Logged in user info & logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {/* User profile block */}
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '10px', fontSize: '12px', background: 'rgba(255,255,255,0.02)' }}>
            {getRoleIcon(currentUser.role)}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: '600' }}>{currentUser.name}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{getRoleLabel(currentUser.role)}</span>
            </div>
          </div>

          {/* Logout button */}
          <button 
            onClick={handleLogout}
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid var(--q1-border)', 
              color: 'var(--q1-color)',
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)'
            }}
            title="Keluar dari Cockpit"
          >
            <LogOut size={16} />
          </button>

        </div>
      </nav>

      {/* Main Workspace Area */}
      <main className="main-content">
        
        <ScopeFilter 
          currentUser={currentUser}
          selectedStoreId={selectedStoreId}
          setSelectedStoreId={setSelectedStoreId}
          selectedArea={selectedArea}
          setSelectedArea={setSelectedArea}
          selectedRegion={selectedRegion}
          setSelectedRegion={setSelectedRegion}
        />
        
        {/* Dynamic rendering of selected tab view */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '500px' }}>
          
          {activeTab === 'dashboard' && (
            <Dashboard 
              currentRole={currentUser.role}
              selectedStoreId={selectedStoreId}
              selectedArea={selectedArea}
              selectedRegion={selectedRegion}
              dailyTransactions={dailyTransactions}
            />
          )}

          {activeTab === 'matrix' && (
            <EisenhowerMatrix 
              currentRole={currentUser.role}
              selectedStoreId={selectedStoreId}
              selectedArea={selectedArea}
              selectedRegion={selectedRegion}
              tasks={tasks}
              setTasks={setTasks}
              selectedTask={taskToOpen}
              setSelectedTask={setTaskToOpen}
              onCloseDetail={handleCloseTaskDetail}
            />
          )}

          {activeTab === 'audit' && (
            <AuditBlueprint 
              currentRole={currentUser.role}
              selectedStoreId={selectedStoreId}
              selectedArea={selectedArea}
              selectedRegion={selectedRegion}
              tasks={tasks}
              setTasks={setTasks}
            />
          )}

          {activeTab === 'collab' && (
            <Collaboration 
              currentRole={currentUser.role}
              selectedStoreId={selectedStoreId}
              selectedArea={selectedArea}
              selectedRegion={selectedRegion}
              tasks={tasks}
              setTasks={setTasks}
              onViewTaskDetail={handleViewTaskDetail}
            />
          )}

          {activeTab === 'daily-input' && currentUser.role === 'SL' && (
            <DailyInput 
              currentUser={currentUser}
              dailyTransactions={dailyTransactions}
              setDailyTransactions={setDailyTransactions}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView 
              currentUser={currentUser}
              credentials={credentials}
              setCredentials={setCredentials}
              dailyTransactions={dailyTransactions}
              setDailyTransactions={setDailyTransactions}
            />
          )}

        </div>

      </main>
      
      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-light)', padding: '16px 24px', textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
        © 2026 Mobeng Indonesia • Sistem Prioritas & Kepatuhan Service Blueprint Terintegrasi.
      </footer>

    </div>
  );
}
