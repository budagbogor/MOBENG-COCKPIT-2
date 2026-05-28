import React from 'react';
import { User, Shield, Briefcase, MapPin } from 'lucide-react';
import { stores, areaCoordinators, regionalHeads } from '../data/mockData';

export default function RoleSwitcher({ 
  currentRole, 
  setCurrentRole, 
  selectedStoreId, 
  setSelectedStoreId,
  selectedArea,
  setSelectedArea,
  selectedRegion,
  setSelectedRegion
}) {
  
  const handleRoleChange = (role) => {
    setCurrentRole(role);
    // Reset selections on role swap to logical defaults
    if (role === 'SL') {
      setSelectedStoreId('mobeng-jemursari');
    } else if (role === 'AC') {
      setSelectedArea('Surabaya & Sidoarjo');
    } else if (role === 'RH') {
      setSelectedRegion('Jawa Timur');
    }
  };

  // Get unique areas and regions from stores list
  const uniqueAreas = [...new Set(stores.map(s => s.area))];
  const uniqueRegions = [...new Set(stores.map(s => s.region))];

  return (
    <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Role Toggle Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>Mode Simulasi Jabatan</label>
          <div className="role-switcher-container">
            <button 
              className={`role-btn ${currentRole === 'SL' ? 'active' : ''}`}
              onClick={() => handleRoleChange('SL')}
            >
              <Briefcase size={16} />
              Store Leader
            </button>
            <button 
              className={`role-btn ${currentRole === 'AC' ? 'active' : ''}`}
              onClick={() => handleRoleChange('AC')}
            >
              <User size={16} />
              Area Coordinator
            </button>
            <button 
              className={`role-btn ${currentRole === 'RH' ? 'active' : ''}`}
              onClick={() => handleRoleChange('RH')}
            >
              <Shield size={16} />
              Regional Head
            </button>
          </div>
        </div>

        {/* Dynamic Context Selector based on role */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>
            {currentRole === 'SL' && "Pilih Outlet Toko"}
            {currentRole === 'AC' && "Pilih Area Koordinasi"}
            {currentRole === 'RH' && "Pilih Regional Head Office"}
          </label>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {currentRole === 'SL' && (
              <div className="select-wrapper">
                <select 
                  className="custom-select" 
                  value={selectedStoreId} 
                  onChange={(e) => setSelectedStoreId(e.target.value)}
                >
                  {stores.map(store => (
                    <option key={store.id} value={store.id}>
                      {store.name} ({store.city})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {currentRole === 'AC' && (
              <div className="select-wrapper">
                <select 
                  className="custom-select" 
                  value={selectedArea} 
                  onChange={(e) => setSelectedArea(e.target.value)}
                >
                  {uniqueAreas.map(area => (
                    <option key={area} value={area}>
                      Area {area}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {currentRole === 'RH' && (
              <div className="select-wrapper">
                <select 
                  className="custom-select" 
                  value={selectedRegion} 
                  onChange={(e) => setSelectedRegion(e.target.value)}
                >
                  {uniqueRegions.map(region => (
                    <option key={region} value={region}>
                      Region {region}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Card describing the currently selected leader */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '8px', borderLeft: '3px solid var(--accent-blue)' }}>
        <MapPin size={14} className="status-good" />
        {currentRole === 'SL' && (
          <div>
            Aktif mengelola <strong>{stores.find(s => s.id === selectedStoreId)?.name}</strong>. Alamat: {stores.find(s => s.id === selectedStoreId)?.address}, {stores.find(s => s.id === selectedStoreId)?.city}.
          </div>
        )}
        {currentRole === 'AC' && (
          <div>
            Area Coordinator: <strong>{areaCoordinators[selectedArea] || "Budi Santoso"}</strong> mengawasi <strong>{stores.filter(s => s.area === selectedArea).length} Toko</strong> di Area {selectedArea}.
          </div>
        )}
        {currentRole === 'RH' && (
          <div>
            Regional Head: <strong>{regionalHeads[selectedRegion] || "Prasetyo Utomo"}</strong> mengawasi <strong>{stores.filter(s => s.region === selectedRegion).length} Toko</strong> di Wilayah {selectedRegion}.
          </div>
        )}
      </div>
    </div>
  );
}
