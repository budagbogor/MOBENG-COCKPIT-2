import React from 'react';
import { 
  DollarSign, Car, Heart, PackageX, Clock, TrendingUp, AlertCircle 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer 
} from 'recharts';
import { stores } from '../data/mockData';

export default function Dashboard({ 
  currentRole, 
  selectedStoreId, 
  selectedArea, 
  selectedRegion, 
  dailyTransactions 
}) {
  // State to filter dynamic dashboard down to a specific store
  const [filterStoreId, setFilterStoreId] = React.useState("all");

  // Reset store filter when AC or RH context changes
  React.useEffect(() => {
    setFilterStoreId("all");
  }, [selectedArea, selectedRegion, currentRole]);

  // 1. Get filtered list of stores based on role context
  const baseActiveStores = stores.filter(store => {
    if (currentRole === 'SL') return store.id === selectedStoreId;
    if (currentRole === 'AC') return store.area === selectedArea;
    if (currentRole === 'RH' || currentRole === 'SA') return store.region === selectedRegion;
    return false;
  });

  const activeStores = filterStoreId === 'all' 
    ? baseActiveStores 
    : baseActiveStores.filter(s => s.id === filterStoreId);

  const activeStoreIds = activeStores.map(s => s.id);

  // 2. Filter daily transactions for active stores
  const storeTx = dailyTransactions.filter(tx => activeStoreIds.includes(tx.storeId));

  // 3. Calculate Targets (May 2026 has 24 days in our report dataset)
  const daysInPeriod = 24;
  let totalSalesTarget = 0;
  let totalUnitTarget = 0;

  activeStores.forEach(store => {
    totalSalesTarget += store.spdTarget * daysInPeriod;
    totalUnitTarget += 12 * daysInPeriod; // 12 units/day target
  });

  // 4. Sum up Actuals from daily transactions list
  let totalSalesActual = 0;
  let totalUnitActual = 0;
  let npsSum = 0;
  let lossSalesSum = 0;
  let onTimeSum = 0;
  
  storeTx.forEach(tx => {
    totalSalesActual += tx.sales;
    totalUnitActual += tx.unitEntry;
    npsSum += tx.npsScore;
    lossSalesSum += tx.lossSalesPercent;
    onTimeSum += tx.onTimePercent;
  });

  const txCount = storeTx.length || 1;
  const avgNpsActual = Math.round(npsSum / txCount) || 0;
  const avgLossSalesActual = parseFloat((lossSalesSum / txCount).toFixed(1)) || 0;
  const avgOnTimeActual = parseFloat((onTimeSum / txCount).toFixed(1)) || 0;

  // Standar values
  const avgNpsTarget = 90;
  const avgLossSalesTarget = 5.0;
  const avgOnTimeTarget = 95.0;

  // 5. Build Historical Trend Data
  // For Dec - Apr we use seeded scale, but for Mei we calculate directly from dynamic daily transactions!
  const months = ["Des 2025", "Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "Mei 2026"];
  const trendHistory = months.map((month, idx) => {
    let salesActual = 0;
    let salesTarget = 0;
    let unitActual = 0;
    let unitTarget = 0;

    if (idx === 5) {
      // May 2026 (Current month - dynamic actuals)
      salesActual = Math.round(totalSalesActual / 1000000); // in Millions Rp
      salesTarget = Math.round(totalSalesTarget / 1000000);
      unitActual = totalUnitActual;
      unitTarget = totalUnitTarget;
    } else {
      // Historical months (Simulated using store base values)
      const factor = 0.85 + (idx * 0.03) + (Math.sin(idx) * 0.04);
      activeStores.forEach(store => {
        const estMonthlyActual = store.spdActual * daysInPeriod * factor;
        const estMonthlyTarget = store.spdTarget * daysInPeriod;
        
        salesActual += estMonthlyActual;
        salesTarget += estMonthlyTarget;
        unitActual += Math.round((estMonthlyActual / 1100000));
        unitTarget += 12 * daysInPeriod;
      });
      salesActual = Math.round(salesActual / 1000000);
      salesTarget = Math.round(salesTarget / 1000000);
    }

    return {
      month,
      SalesActual: salesActual,
      SalesTarget: salesTarget,
      UnitEntryActual: unitActual,
      UnitEntryTarget: unitTarget
    };
  });

  // Format rupiah helper
  const formatRupiah = (val) => {
    return "Rp " + (val / 1000000).toLocaleString('id-ID') + " Jt";
  };

  const getPercentage = (actual, target) => {
    if (!target) return 0;
    return Math.round((actual / target) * 100);
  };

  const getSalesPercent = getPercentage(totalSalesActual, totalSalesTarget);
  const getUnitPercent = getPercentage(totalUnitActual, totalUnitTarget);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Bar with Store Filters for AC/RH */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '700' }}>
            {currentRole === 'SL' && `Analisis Kinerja Toko: ${activeStores[0]?.name}`}
            {currentRole === 'AC' && `Kinerja Area: ${selectedArea}`}
            {currentRole === 'RH' && `Kinerja Regional: ${selectedRegion}`}
            {currentRole === 'SA' && `Kinerja Regional (Super Admin): ${selectedRegion}`}
          </h2>
        </div>
        
        {currentRole !== 'SL' && baseActiveStores.length > 1 && (
          <div className="select-wrapper">
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginRight: '8px' }}>Pilih Cabang Toko:</span>
            <select 
              className="custom-select" 
              value={filterStoreId} 
              onChange={(e) => setFilterStoreId(e.target.value)}
              style={{ padding: '8px 30px 8px 12px', fontSize: '13px' }}
            >
              <option value="all">Semua Cabang ({baseActiveStores.length})</option>
              {baseActiveStores.map(store => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      
      {/* KPI Cards Row */}
      <div className="dashboard-grid">
        
        {/* KPI 1: Sales */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Pendapatan Jasa & Part</span>
            <DollarSign size={20} className="status-good" />
          </div>
          <div className="kpi-value-section">
            <span className="kpi-value">{formatRupiah(totalSalesActual)}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="kpi-footer">
              <span className="kpi-target">Target: {formatRupiah(totalSalesTarget)}</span>
              <span className={`kpi-percentage ${getSalesPercent >= 100 ? 'status-good' : getSalesPercent >= 90 ? 'status-warn' : 'status-bad'}`}>
                {getSalesPercent}%
              </span>
            </div>
            <div className="kpi-progress-bar">
              <div className="kpi-progress-fill" style={{ width: `${Math.min(100, getSalesPercent)}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 2: Unit Entry */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Unit Entry (Mobil)</span>
            <Car size={20} style={{ color: 'var(--accent-blue)' }} />
          </div>
          <div className="kpi-value-section">
            <span className="kpi-value">{totalUnitActual.toLocaleString('id-ID')}</span>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>mobil</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="kpi-footer">
              <span className="kpi-target">Target: {totalUnitTarget.toLocaleString('id-ID')}</span>
              <span className={`kpi-percentage ${getUnitPercent >= 100 ? 'status-good' : getUnitPercent >= 90 ? 'status-warn' : 'status-bad'}`}>
                {getUnitPercent}%
              </span>
            </div>
            <div className="kpi-progress-bar">
              <div className="kpi-progress-fill" style={{ width: `${Math.min(100, getUnitPercent)}%`, background: 'var(--q2-gradient)' }}></div>
            </div>
          </div>
        </div>

        {/* KPI 3: Customer Satisfaction */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Kepuasan (Rating/NPS)</span>
            <Heart size={20} style={{ color: 'hsl(340, 85%, 65%)' }} />
          </div>
          <div className="kpi-value-section">
            <span className="kpi-value">{avgNpsActual}</span>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>/ 100</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="kpi-footer">
              <span className="kpi-target">Target Standar: {avgNpsTarget}</span>
              <span className={`kpi-percentage ${avgNpsActual >= avgNpsTarget ? 'status-good' : avgNpsActual >= avgNpsTarget - 5 ? 'status-warn' : 'status-bad'}`}>
                {avgNpsActual >= avgNpsTarget ? 'Di Atas Standar' : 'Di Bawah Standar'}
              </span>
            </div>
            <div className="kpi-progress-bar">
              <div className="kpi-progress-fill" style={{ width: `${Math.min(100, avgNpsActual)}%`, background: 'linear-gradient(to right, hsl(340, 85%, 65%), hsl(0, 85%, 65%))' }}></div>
            </div>
          </div>
        </div>

        {/* KPI 4: Loss Sales Rate */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Loss Sales (Part Kosong)</span>
            <PackageX size={20} className={avgLossSalesActual <= avgLossSalesTarget ? 'status-good' : 'status-bad'} />
          </div>
          <div className="kpi-value-section">
            <span className="kpi-value">{avgLossSalesActual}%</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="kpi-footer">
              <span className="kpi-target">Standar Maks: {avgLossSalesTarget}%</span>
              <span className={`kpi-percentage ${avgLossSalesActual <= avgLossSalesTarget ? 'status-good' : 'status-bad'}`}>
                {avgLossSalesActual <= avgLossSalesTarget ? 'Aman' : 'Tinggi!'}
              </span>
            </div>
            <div className="kpi-progress-bar">
              <div 
                className="kpi-progress-fill" 
                style={{ 
                  width: `${Math.min(100, (avgLossSalesActual / 10) * 100)}%`, 
                  background: avgLossSalesActual <= avgLossSalesTarget ? 'var(--q3-gradient)' : 'var(--q1-gradient)'
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* KPI 5: On-Time Delivery */}
        <div className="glass-panel kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Ketepatan Waktu Servis</span>
            <Clock size={20} className={avgOnTimeActual >= avgOnTimeTarget ? 'status-good' : 'status-warn'} />
          </div>
          <div className="kpi-value-section">
            <span className="kpi-value">{avgOnTimeActual}%</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="kpi-footer">
              <span className="kpi-target">Target Standar: {avgOnTimeTarget}%</span>
              <span className={`kpi-percentage ${avgOnTimeActual >= avgOnTimeTarget ? 'status-good' : 'status-warn'}`}>
                {avgOnTimeActual >= avgOnTimeTarget ? 'On-Time' : 'Terhambat'}
              </span>
            </div>
            <div className="kpi-progress-bar">
              <div className="kpi-progress-fill" style={{ width: `${Math.min(100, avgOnTimeActual)}%`, background: 'var(--q3-gradient)' }}></div>
            </div>
          </div>
        </div>

      </div>

      {/* Graph and Insights */}
      <div className="insights-layout">
        
        {/* Trend Area Chart */}
        <div className="glass-panel chart-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px' }}>
              <TrendingUp size={18} style={{ color: 'var(--accent-blue)' }} />
              Tren Pendapatan Bulanan (Desember 2025 - Mei 2026)
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>*Data dalam Juta Rupiah (Des-Apr estimasi, Mei transaksi riil)</span>
          </div>
          <div style={{ width: '100%', height: '280px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSalesTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--text-muted)" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="var(--text-muted)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" style={{ fontSize: '11px' }} />
                <YAxis stroke="var(--text-muted)" style={{ fontSize: '11px' }} />
                <Tooltip 
                  contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', borderColor: 'var(--border-light)', borderRadius: '12px', color: 'var(--text-primary)' }} 
                  itemStyle={{ color: 'var(--text-secondary)' }}
                />
                <Legend style={{ fontSize: '12px' }} />
                <Area name="Pencapaian Riil" type="monotone" dataKey="SalesActual" stroke="var(--accent-blue)" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                <Area name="Target Pendapatan" type="monotone" dataKey="SalesTarget" stroke="rgba(255,255,255,0.2)" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorSalesTarget)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actionable Insights Board */}
        <div className="glass-panel audit-score-summary">
          <h3 style={{ fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} className="status-warn" />
            Analisis Kinerja Area
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'center' }}>
            
            <div style={{ background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Jumlah Outlet Aktif:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{activeStores.length} Cabang</strong>
            </div>

            {getSalesPercent < 95 ? (
              <div style={{ background: 'rgba(239, 68, 68, 0.05)', padding: '14px', borderRadius: '12px', borderLeft: '4px solid var(--q1-color)' }}>
                <div style={{ fontWeight: '600', fontSize: '13px', marginBottom: '4px', color: 'var(--q1-color)' }}>Rekomendasi Penjualan</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  Sales wilayah {getSalesPercent}%. Koordinasikan penawaran promo ban luar daerah kepada Store Leader dan perketat standar hospitality.
                </div>
              </div>
            ) : (
              <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '14px', borderRadius: '12px', borderLeft: '4px solid var(--accent-teal)' }}>
                <div style={{ fontWeight: '600', fontSize: '13px', marginBottom: '4px', color: 'var(--accent-teal)' }}>Pencapaian Wilayah Sehat</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  Wilayah ini mencapai target rata-rata ({getSalesPercent}%). Pastikan pemeliharaan rutin lift dan balancing berjalan sesuai jadwal.
                </div>
              </div>
            )}

            {avgLossSalesActual > avgLossSalesTarget ? (
              <div style={{ background: 'rgba(245, 158, 11, 0.05)', padding: '14px', borderRadius: '12px', borderLeft: '4px solid hsl(38, 92%, 50%)' }}>
                <div style={{ fontWeight: '600', fontSize: '13px', marginBottom: '4px', color: 'hsl(38, 92%, 50%)' }}>Loss Sales Lampaui Batas ({avgLossSalesActual}%)</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  Kerugian akibat part kosong melebihi 5%. Pastikan Store Leader menginput register penjualan hilang agar redistribusi stok dari gudang regional dipercepat.
                </div>
              </div>
            ) : (
              <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '14px', borderRadius: '12px', borderLeft: '4px solid var(--accent-teal)' }}>
                <div style={{ fontWeight: '600', fontSize: '13px', marginBottom: '4px', color: 'var(--accent-teal)' }}>Loss Sales Aman</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  Kerugian part kosong ({avgLossSalesActual}%) berada di bawah ambang batas toleransi.
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
