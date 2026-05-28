import React, { useState } from 'react';
import { 
  Settings, Upload, Download, UserPlus, ShieldCheck, 
  Users, Trash2, AlertCircle, CheckCircle, FileJson
} from 'lucide-react';
import { stores } from '../data/mockData';

export default function SettingsView({
  currentUser,
  credentials,
  setCredentials,
  dailyTransactions,
  setDailyTransactions
}) {
  
  // 1. Tab active state inside Settings
  const [activeSubTab, setActiveSubTab] = useState('user-management'); // 'user-management' | 'data-sync'

  // 2. States for Add User form
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('SL'); // 'SL' | 'AC' | 'RH' | 'SA'
  const [newPassword, setNewPassword] = useState('');
  const [newScope, setNewScope] = useState('mobeng-harapan-indah'); // default store
  const [userError, setUserError] = useState('');
  const [userSuccess, setUserSuccess] = useState('');

  // 3. States for Data Upload
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [mergeOption, setMergeOption] = useState('merge'); // 'merge' | 'overwrite'

  // Available scopes lists
  const availableStores = stores;
  const availableAreas = ['Prayogi', 'Fajar', 'Indra', 'Daniel'];
  const availableRegions = ['JKT', 'SBY'];

  // Handle role change to set proper default scope
  const handleRoleChange = (role) => {
    setNewRole(role);
    if (role === 'SL') {
      setNewScope(availableStores[0].id);
    } else if (role === 'AC') {
      setNewScope(availableAreas[0]);
    } else if (role === 'RH') {
      setNewScope(availableRegions[0]);
    } else {
      setNewScope('ALL');
    }
  };

  // Add User handler
  const handleAddUser = (e) => {
    e.preventDefault();
    setUserError('');
    setUserSuccess('');

    if (!newUsername.trim() || !newName.trim() || !newPassword.trim()) {
      setUserError('Semua kolom formulir harus diisi!');
      return;
    }

    // Check if username already exists
    const exists = credentials.some(u => u.username.toLowerCase() === newUsername.toLowerCase());
    if (exists) {
      setUserError(`Username "${newUsername}" sudah terdaftar. Gunakan email/nama lain.`);
      return;
    }

    // Resolve name/scope details for specific roles
    let userScope = newScope;
    let userArea = '';
    let userRegion = '';

    if (newRole === 'SL') {
      const store = stores.find(s => s.id === newScope);
      userArea = store?.area || '';
      userRegion = store?.region || '';
    } else if (newRole === 'AC') {
      userArea = newScope;
      userRegion = newScope === 'Daniel' ? 'SBY' : 'JKT';
    } else if (newRole === 'RH') {
      userRegion = newScope;
    }

    const newUser = {
      username: newUsername.trim(),
      name: newName.trim(),
      role: newRole,
      scope: userScope,
      password: newPassword,
      ...(newRole === 'SL' && { area: userArea, region: userRegion }),
      ...(newRole === 'AC' && { region: userRegion })
    };

    setCredentials([...credentials, newUser]);
    setUserSuccess(`Akun "${newName}" berhasil didaftarkan sebagai ${newRole}!`);
    
    // Clear inputs
    setNewUsername('');
    setNewName('');
    setNewPassword('');
    handleRoleChange(newRole); // Reset scope to default for current role
  };

  // Delete User handler
  const handleDeleteUser = (username) => {
    if (username === currentUser.username) {
      alert('Anda tidak bisa menghapus akun Anda yang sedang aktif digunakan.');
      return;
    }
    if (window.confirm(`Apakah Anda yakin ingin menghapus akun "${username}"?`)) {
      setCredentials(credentials.filter(u => u.username !== username));
    }
  };

  // Download Sample JSON file helper
  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        storeId: "mobeng-harapan-indah",
        date: "2026-05-25",
        sales: 18500000,
        unitEntry: 15,
        npsScore: 95,
        lossSalesPercent: 2.5,
        onTimePercent: 98.5
      },
      {
        storeId: "mobeng-jemursari-sby",
        date: "2026-05-25",
        sales: 14200000,
        unitEntry: 10,
        npsScore: 90,
        lossSalesPercent: 4.0,
        onTimePercent: 96.0
      }
    ];

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(sampleData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "format_transaksi_mobeng.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export current dailyTransactions list
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dailyTransactions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mobeng_transactions_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Upload JSON Data handler
  const handleFileUpload = (e) => {
    setUploadError('');
    setUploadSuccess('');
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);

        if (!Array.isArray(parsed)) {
          setUploadError('Gagal: Struktur file harus berupa JSON Array (dimulai dengan "[").');
          return;
        }

        // Validate items inside
        const validTransactions = [];
        const invalidItems = [];

        parsed.forEach((item, index) => {
          // Check for mandatory fields
          const hasStore = stores.some(s => s.id === item.storeId);
          const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(item.date);
          const hasSales = typeof item.sales === 'number';
          const hasUnit = typeof item.unitEntry === 'number';
          
          if (hasStore && hasDate && hasSales && hasUnit) {
            validTransactions.push({
              id: item.id || `tx-${item.storeId}-${item.date}`,
              storeId: item.storeId,
              date: item.date,
              sales: item.sales,
              unitEntry: item.unitEntry,
              npsScore: typeof item.npsScore === 'number' ? item.npsScore : 90,
              lossSalesPercent: typeof item.lossSalesPercent === 'number' ? item.lossSalesPercent : 4.0,
              onTimePercent: typeof item.onTimePercent === 'number' ? item.onTimePercent : 95.0
            });
          } else {
            invalidItems.push(index + 1);
          }
        });

        if (validTransactions.length === 0) {
          setUploadError('Gagal: Tidak ada transaksi valid yang ditemukan dalam berkas.');
          return;
        }

        if (invalidItems.length > 0) {
          setUploadError(`Peringatan: Baris ke-${invalidItems.join(', ')} dilewati karena format salah.`);
        }

        // Apply state update (merge/overwrite)
        if (mergeOption === 'overwrite') {
          setDailyTransactions(validTransactions);
          setUploadSuccess(`Sukses menimpa data! Berhasil memuat ${validTransactions.length} log transaksi baru.`);
        } else {
          // Merge (Upsert)
          setDailyTransactions(prev => {
            const merged = [...prev];
            validTransactions.forEach(newTx => {
              const existingIndex = merged.findIndex(t => t.storeId === newTx.storeId && t.date === newTx.date);
              if (existingIndex > -1) {
                merged[existingIndex] = newTx; // Overwrite day log
              } else {
                merged.push(newTx); // Append
              }
            });
            return merged;
          });
          setUploadSuccess(`Sukses menggabungkan data! Berhasil menyisipkan/memperbarui ${validTransactions.length} log transaksi.`);
        }

      } catch (err) {
        setUploadError('Gagal: Berkas tidak valid atau rusak. Pastikan berkas adalah teks JSON valid.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    
    // Clear input value
    e.target.value = null;
  };

  const getStoreName = (storeId) => {
    return stores.find(s => s.id === storeId)?.name || storeId;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={20} style={{ color: 'var(--accent-blue)' }} />
          Pengaturan Sistem & Pengendali Data
        </h2>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Kelola kredensial akses pengguna dan sinkronisasi berkas transaksi di LocalStorage.
        </p>
      </div>

      {/* Tabs */}
      <div className="view-tabs" style={{ borderBottom: 'none', paddingBottom: 0 }}>
        <button 
          className={`tab-btn ${activeSubTab === 'user-management' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('user-management')}
          style={{ fontSize: '13px', padding: '8px 16px' }}
        >
          <Users size={15} />
          Manajemen Pengguna
        </button>
        <button 
          className={`tab-btn ${activeSubTab === 'data-sync' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('data-sync')}
          style={{ fontSize: '13px', padding: '8px 16px' }}
        >
          <FileJson size={15} />
          Sinkronisasi & Unggah Data
        </button>
      </div>

      {/* View 1: User Management */}
      {activeSubTab === 'user-management' && (
        <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', alignItems: 'start' }}>
          
          {/* Card 1: Add User Form */}
          {currentUser.role === 'SA' ? (
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserPlus size={16} className="status-good" />
                Tambah Pengguna Baru
              </h3>

              {userError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid var(--q1-border)', padding: '10px 14px', borderRadius: '8px', color: 'var(--q1-color)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertCircle size={14} />
                  {userError}
                </div>
              )}

              {userSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid var(--accent-teal)', padding: '10px 14px', borderRadius: '8px', color: 'var(--accent-teal)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle size={14} />
                  {userSuccess}
                </div>
              )}

              <form onSubmit={handleAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>Username / Email</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Contoh: budi@gmail.com atau budi123"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>Nama Lengkap</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Contoh: Budi Santoso"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>Jabatan / Peran</label>
                  <div className="select-wrapper">
                    <select 
                      className="custom-select" 
                      value={newRole}
                      onChange={(e) => handleRoleChange(e.target.value)}
                    >
                      <option value="SL">Store Leader (SL)</option>
                      <option value="AC">Area Coordinator (AC)</option>
                      <option value="RH">Regional Head (RH)</option>
                      <option value="SA">Super Admin (SA)</option>
                    </select>
                  </div>
                </div>

                {newRole !== 'SA' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                      Cakupan Kerja (Scope)
                    </label>
                    <div className="select-wrapper">
                      <select 
                        className="custom-select" 
                        value={newScope}
                        onChange={(e) => setNewScope(e.target.value)}
                      >
                        {newRole === 'SL' && availableStores.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                        {newRole === 'AC' && availableAreas.map(a => (
                          <option key={a} value={a}>Area AC {a}</option>
                        ))}
                        {newRole === 'RH' && availableRegions.map(r => (
                          <option key={r} value={r}>Region {r}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>Sandi Pengaman</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    placeholder="Masukkan sandi akun baru..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', justifyContent: 'center', marginTop: '8px' }}>
                  <UserPlus size={16} />
                  Simpan Pengguna
                </button>

              </form>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', height: '100%', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <ShieldCheck size={40} style={{ color: 'var(--text-muted)' }} />
              <h3 style={{ fontSize: '15px', fontWeight: '700' }}>Akses Terbatas Admin</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', maxWidth: '280px', lineHeight: '1.5' }}>
                Pembuatan pengguna baru dan manajemen kredensial hanya didelegasikan kepada peran **Super Admin (SA)**.
              </p>
            </div>
          )}

          {/* Card 2: Users List Table */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={16} style={{ color: 'var(--accent-blue)' }} />
              Daftar Pengguna Aktif ({credentials.length})
            </h3>

            <div style={{ overflowX: 'auto', maxHeight: '420px', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                    <th style={{ padding: '8px' }}>Nama / Username</th>
                    <th style={{ padding: '8px' }}>Peran</th>
                    <th style={{ padding: '8px' }}>Scope</th>
                    {currentUser.role === 'SA' && <th style={{ padding: '8px', textAlign: 'center' }}>Hapus</th>}
                  </tr>
                </thead>
                <tbody>
                  {credentials.map((user) => (
                    <tr key={user.username} style={{ borderBottom: '1px dotted var(--border-light)', verticalAlign: 'middle' }}>
                      <td style={{ padding: '8px 4px' }}>
                        <div style={{ fontWeight: '600' }}>{user.name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{user.username}</div>
                      </td>
                      <td style={{ padding: '8px 4px' }}>
                        <span style={{ 
                          background: user.role === 'SA' ? 'rgba(165,180,252,0.12)' : (user.role === 'RH' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)'),
                          color: user.role === 'SA' ? '#a5b4fc' : (user.role === 'RH' ? 'var(--q1-color)' : 'var(--accent-blue)'),
                          padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: '700' 
                        }}>
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '8px 4px', color: 'var(--text-secondary)' }}>
                        {user.role === 'SL' ? getStoreName(user.scope) : user.scope}
                      </td>
                      {currentUser.role === 'SA' && (
                        <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                          <button 
                            onClick={() => handleDeleteUser(user.username)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--q1-color)', cursor: 'pointer', opacity: user.username === currentUser.username ? 0.3 : 0.8 }}
                            disabled={user.username === currentUser.username}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* View 2: Data Import / Sync */}
      {activeSubTab === 'data-sync' && (
        <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', alignItems: 'start' }}>
          
          {/* Card 1: Import Files */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={16} style={{ color: 'var(--accent-teal)' }} />
              Unggah Log Transaksi Harian
            </h3>

            {uploadError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid var(--q1-border)', padding: '10px 14px', borderRadius: '8px', color: 'var(--q1-color)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={14} />
                <span style={{ fontSize: '11px', lineHeight: '1.4' }}>{uploadError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid var(--accent-teal)', padding: '10px 14px', borderRadius: '8px', color: 'var(--accent-teal)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={14} />
                <span style={{ fontSize: '11px', lineHeight: '1.4' }}>{uploadSuccess}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                Metode Penggabungan Data:
              </label>
              
              <div style={{ display: 'flex', gap: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                  <input 
                    type="radio" 
                    name="merge_option" 
                    value="merge" 
                    checked={mergeOption === 'merge'} 
                    onChange={() => setMergeOption('merge')} 
                  />
                  Gabungkan (Upsert)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                  <input 
                    type="radio" 
                    name="merge_option" 
                    value="overwrite" 
                    checked={mergeOption === 'overwrite'} 
                    onChange={() => setMergeOption('overwrite')} 
                  />
                  Timpa Semua Data (Overwrite)
                </label>
              </div>
            </div>

            <div style={{ border: '2px dashed var(--border-light)', borderRadius: '12px', padding: '30px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: 'rgba(255,255,255,0.01)', textAlign: 'center', position: 'relative' }}>
              <FileJson size={32} style={{ color: 'var(--text-muted)' }} />
              <div>
                <span style={{ fontSize: '12px', display: 'block', fontWeight: '600' }}>Klik tombol di bawah untuk memilih file</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Berkas unggahan harus berformat .json</span>
              </div>
              
              <input 
                type="file" 
                accept=".json"
                onChange={handleFileUpload}
                style={{ 
                  position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer'
                }} 
              />
              <button type="button" className="btn-secondary" style={{ pointerEvents: 'none' }}>
                Pilih Berkas JSON
              </button>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-light)', fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              <strong>Catatan:</strong> Penggabungan (Upsert) akan memperbarui data harian jika tanggal & outlet yang diunggah sudah ada di basis data lokal, atau menyisipkan data baru jika belum terdaftar.
            </div>
          </div>

          {/* Card 2: Data Operations (Backup & Templates) */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Download size={16} style={{ color: 'var(--accent-blue)' }} />
              Unduhan Contoh & Backup Data
            </h3>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              Gunakan opsi di bawah ini untuk mencadangkan data transaksi harian lokal atau mendapatkan file format standar sebagai panduan format data.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
              <button 
                onClick={handleDownloadTemplate} 
                className="btn-secondary" 
                style={{ padding: '12px', width: '100%', justifyContent: 'center' }}
              >
                <Download size={16} />
                Unduh Contoh Format JSON
              </button>

              <button 
                onClick={handleExportData} 
                className="btn-primary" 
                style={{ padding: '12px', width: '100%', justifyContent: 'center', background: 'var(--q2-gradient)' }}
              >
                <Download size={16} />
                Ekspor Transaksi Saat Ini (Backup)
              </button>
            </div>

            <div style={{ background: 'rgba(245, 158, 11, 0.05)', padding: '12px', borderRadius: '8px', border: '1px solid hsla(38, 92%, 50%, 0.2)', fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              <strong>Perhatian:</strong> Ekspor ini mencadangkan seluruh data transaksi yang tersimpan di browser Anda saat ini. Simpan file hasil unduhan dengan aman.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
