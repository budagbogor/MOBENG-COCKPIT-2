import React from 'react';
import { MapPin, Globe } from 'lucide-react';
import { stores } from '../data/mockData';

export default function ScopeFilter({ 
  currentUser,
  selectedStoreId, 
  setSelectedStoreId,
  selectedArea,
  setSelectedArea,
  selectedRegion,
  setSelectedRegion
}) {
  
  const role = currentUser.role;

  // 1. Get unique Areas and Regions
  const uniqueRegions = ['JKT', 'SBY'];
  
  // Filter areas based on selected Region
  const getAreasInRegion = (region) => {
    if (region === 'JKT') return ['Prayogi', 'Fajar', 'Indra'];
    return ['Daniel'];
  };

  const visibleAreas = role === 'RH' 
    ? getAreasInRegion(currentUser.scope) // Locked to RH region
    : (role === 'SA' ? getAreasInRegion(selectedRegion) : [selectedArea]);

  // Filter stores based on selected Area
  const visibleStores = stores.filter(store => {
    if (role === 'SL') return store.id === currentUser.scope;
    if (role === 'AC') return store.area === currentUser.scope;
    return store.area === selectedArea;
  });

  // Ensure selected values are in scope when filters change
  React.useEffect(() => {
    if (role === 'SA' || role === 'RH') {
      const areas = getAreasInRegion(selectedRegion);
      if (!areas.includes(selectedArea)) {
        setSelectedArea(areas[0]);
      }
    }
  }, [selectedRegion]);

  React.useEffect(() => {
    const matched = visibleStores.some(s => s.id === selectedStoreId);
    if (!matched && visibleStores.length > 0) {
      setSelectedStoreId(visibleStores[0].id);
    }
  }, [selectedArea, selectedRegion]);

  if (role === 'SL') {
    // Readonly status for Store Leader
    return (
      <div className="glass-panel" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', borderLeft: '3px solid var(--accent-teal)' }}>
        <MapPin size={16} className="status-good" />
        <div>
          Outlet Aktif: <strong>{storeDetails()?.name}</strong> • Region {selectedRegion} • AC: {selectedArea}
        </div>
      </div>
    );
  }

  function storeDetails() {
    return stores.find(s => s.id === selectedStoreId);
  }

  return (
    <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid var(--accent-blue)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Globe size={18} style={{ color: 'var(--accent-blue)' }} />
          <span style={{ fontSize: '14px', fontWeight: '700', fontFamily: 'Outfit' }}>
            Lingkup Pemantauan Data
          </span>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {/* 1. Region Selector (Super Admin only) */}
          {role === 'SA' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Region:</span>
              <div className="select-wrapper">
                <select 
                  className="custom-select" 
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  style={{ padding: '6px 30px 6px 12px', fontSize: '12px' }}
                >
                  {uniqueRegions.map(reg => (
                    <option key={reg} value={reg}>Region {reg}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* 2. Area Selector (Super Admin & Regional Head) */}
          {(role === 'SA' || role === 'RH') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>AC Area:</span>
              <div className="select-wrapper">
                <select 
                  className="custom-select" 
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  style={{ padding: '6px 30px 6px 12px', fontSize: '12px' }}
                >
                  {visibleAreas.map(area => (
                    <option key={area} value={area}>AC {area}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* 3. Store Selector (Super Admin, RH, and AC) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Cabang Toko:</span>
            <div className="select-wrapper">
              <select 
                className="custom-select" 
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                style={{ padding: '6px 30px 6px 12px', fontSize: '12px' }}
              >
                {visibleStores.map(store => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

        </div>

      </div>

      {/* Info context summary */}
      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
        Menampilkan data terintegrasi untuk: <strong>{storeDetails()?.name}</strong> • Kota: {storeDetails()?.city} • Kategori: {storeDetails()?.category}
      </div>

    </div>
  );
}
