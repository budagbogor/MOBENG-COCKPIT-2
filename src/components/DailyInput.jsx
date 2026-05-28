import React, { useState } from 'react';
import { 
  Calendar, DollarSign, Car, Heart, PackageX, Clock, Save, Trash2, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { stores } from '../data/mockData';

export default function DailyInput({ currentUser, dailyTransactions, setDailyTransactions }) {
  
  // Active store details based on logged-in Store Leader
  const activeStoreId = currentUser.scope;
  const storeDetails = stores.find(s => s.id === activeStoreId);
  
  // Local form state
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [sales, setSales] = useState("");
  const [unitEntry, setUnitEntry] = useState("");
  const [npsScore, setNpsScore] = useState("90");
  const [lossSalesPercent, setLossSalesPercent] = useState("3.5");
  const [onTimePercent, setOnTimePercent] = useState("95.0");
  
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Get historical transactions for this specific store, sorted descending by date
  const storeTransactions = dailyTransactions
    .filter(tx => tx.storeId === activeStoreId)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Handle Form Submission
  const handleSaveTransaction = (e) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    const salesVal = parseInt(sales);
    const unitVal = parseInt(unitEntry);
    const npsVal = parseInt(npsScore);
    const lossVal = parseFloat(lossSalesPercent);
    const onTimeVal = parseFloat(onTimePercent);

    if (isNaN(salesVal) || salesVal <= 0) {
      setErrorMsg("Masukkan nilai penjualan yang valid.");
      return;
    }
    if (isNaN(unitVal) || unitVal < 0) {
      setErrorMsg("Masukkan jumlah unit entry yang valid.");
      return;
    }
    if (isNaN(npsVal) || npsVal < 0 || npsVal > 100) {
      setErrorMsg("Skor NPS harus antara 0 dan 100.");
      return;
    }
    if (isNaN(lossVal) || lossVal < 0 || lossVal > 100) {
      setErrorMsg("Persentase Loss Sales harus antara 0% dan 100%.");
      return;
    }
    if (isNaN(onTimeVal) || onTimeVal < 0 || onTimeVal > 100) {
      setErrorMsg("Persentase On-Time Delivery harus antara 0% dan 100%.");
      return;
    }

    // Check if entry for this date already exists
    const dateExists = dailyTransactions.some(
      tx => tx.storeId === activeStoreId && tx.date === date
    );

    let updatedTxList;
    const newTx = {
      id: `tx-${activeStoreId}-${date}`,
      storeId: activeStoreId,
      date,
      sales: salesVal,
      unitEntry: unitVal,
      npsScore: npsVal,
      lossSalesPercent: lossVal,
      onTimePercent: onTimeVal
    };

    if (dateExists) {
      // Overwrite/update existing record
      updatedTxList = dailyTransactions.map(tx => 
        (tx.storeId === activeStoreId && tx.date === date) ? newTx : tx
      );
      setSuccessMsg(`Data transaksi tanggal ${date} berhasil diperbarui!`);
    } else {
      // Insert new record
      updatedTxList = [newTx, ...dailyTransactions];
      setSuccessMsg(`Data transaksi tanggal ${date} berhasil disimpan!`);
    }

    setDailyTransactions(updatedTxList);
    // Reset form inputs (except date)
    setSales("");
    setUnitEntry("");
    
    // Clear success message after 4 seconds
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  // Delete transaction log
  const handleDeleteTransaction = (txId) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus catatan transaksi harian ini?")) {
      setDailyTransactions(dailyTransactions.filter(tx => tx.id !== txId));
    }
  };

  // Daily target references
  const dailySalesTarget = storeDetails?.spdTarget || 10000000;
  // Let's estimate daily unit target is Monthly unit target (e.g. 300) divided by 24 days = ~12 units
  const dailyUnitTarget = 12;

  const formatRupiah = (val) => {
    return "Rp " + val.toLocaleString('id-ID');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Page header */}
      <div>
        <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={20} style={{ color: 'var(--accent-blue)' }} />
          Input Transaksi Harian Toko
        </h2>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Pencatatan data operasional harian untuk <strong>{storeDetails?.name}</strong>. Data ini akan disinkronisasikan ke Dasbor Utama AC & RH secara instan.
        </p>
      </div>

      {/* Form and daily stats cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Form panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '16px' }}>
            Formulir Catatan Harian
          </h3>

          {successMsg && (
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid var(--q3-border)', padding: '12px', borderRadius: '10px', color: 'var(--accent-teal)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <CheckCircle2 size={16} />
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid var(--q1-border)', padding: '12px', borderRadius: '10px', color: 'var(--q1-color)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <AlertCircle size={16} />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSaveTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Date Picker */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tanggal Operasional</label>
              <input 
                type="date" 
                className="form-control" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                required
              />
            </div>

            {/* Sales Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Total Sales (Part & Jasa)</label>
                <span style={{ color: 'var(--text-muted)' }}>Target: {formatRupiah(dailySalesTarget)}</span>
              </div>
              <div style={{ position: 'relative' }}>
                <input 
                  type="number" 
                  className="form-control" 
                  placeholder="Misal: 15500000" 
                  value={sales} 
                  onChange={(e) => setSales(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
                <DollarSign size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Unit Entry Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Unit Entry (Jumlah Mobil)</label>
                <span style={{ color: 'var(--text-muted)' }}>Target: {dailyUnitTarget} Mobil</span>
              </div>
              <div style={{ position: 'relative' }}>
                <input 
                  type="number" 
                  className="form-control" 
                  placeholder="Misal: 12" 
                  value={unitEntry} 
                  onChange={(e) => setUnitEntry(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
                <Car size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Minor KPIs (NPS, Loss Sales, On-time) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>NPS (Kepuasan)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={npsScore} 
                  onChange={(e) => setNpsScore(e.target.value)} 
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Loss Sales (%)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="form-control" 
                  value={lossSalesPercent} 
                  onChange={(e) => setLossSalesPercent(e.target.value)} 
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Ketepatan Waktu Servis (On-Time %)</label>
              <input 
                type="number" 
                step="0.1" 
                className="form-control" 
                value={onTimePercent} 
                onChange={(e) => setOnTimePercent(e.target.value)} 
                required
              />
            </div>

            {/* Save Button */}
            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px', padding: '12px' }}>
              <Save size={16} />
              Simpan Transaksi Harian
            </button>

          </form>
        </div>

        {/* History Table */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '520px', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
            Riwayat Pencatatan Harian (Mei 2026)
          </h3>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '10px 8px' }}>Tanggal</th>
                  <th style={{ padding: '10px 8px' }}>Sales</th>
                  <th style={{ padding: '10px 8px' }}>Unit</th>
                  <th style={{ padding: '10px 8px' }}>NPS</th>
                  <th style={{ padding: '10px 8px' }}>Loss</th>
                  <th style={{ padding: '10px 8px' }}>On-Time</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {storeTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ padding: '30px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                      Belum ada data transaksi harian terdaftar.
                    </td>
                  </tr>
                ) : (
                  storeTransactions.map(tx => {
                    const hitsSales = tx.sales >= dailySalesTarget;
                    const hitsUnit = tx.unitEntry >= dailyUnitTarget;
                    
                    return (
                      <tr 
                        key={tx.id} 
                        style={{ 
                          borderBottom: '1px solid rgba(255,255,255,0.02)',
                          transition: 'var(--transition-smooth)'
                        }}
                        className="table-row-hover"
                      >
                        <td style={{ padding: '12px 8px', fontWeight: '500' }}>{tx.date}</td>
                        <td style={{ padding: '12px 8px', color: hitsSales ? 'var(--accent-teal)' : 'var(--text-primary)' }}>
                          {formatRupiah(tx.sales)}
                        </td>
                        <td style={{ padding: '12px 8px', color: hitsUnit ? 'var(--accent-teal)' : 'var(--text-primary)' }}>
                          {tx.unitEntry}
                        </td>
                        <td style={{ padding: '12px 8px' }}>{tx.npsScore}</td>
                        <td style={{ padding: '12px 8px', color: tx.lossSalesPercent <= 5 ? 'var(--accent-teal)' : 'var(--q1-color)' }}>
                          {tx.lossSalesPercent}%
                        </td>
                        <td style={{ padding: '12px 8px', color: tx.onTimePercent >= 95 ? 'var(--accent-teal)' : 'var(--text-primary)' }}>
                          {tx.onTimePercent}%
                        </td>
                        <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                          <button 
                            onClick={() => handleDeleteTransaction(tx.id)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--q1-color)', cursor: 'pointer', opacity: 0.7, padding: '4px' }}
                            title="Hapus Catatan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
