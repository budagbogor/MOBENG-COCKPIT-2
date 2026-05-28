import React, { useState } from 'react';
import { Shield, Key, AlertCircle } from 'lucide-react';
import { userCredentials, stores } from '../data/mockData';

export default function Login({ onLoginSuccess, credentials = userCredentials }) {
  const [role, setRole] = useState('SL'); // 'SL' | 'AC' | 'RH' | 'SA'
  const [selectedUser, setSelectedUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Get users filtered by selected role
  const filteredUsers = credentials.filter(u => u.role === role);

  // Set default selected user when role changes
  React.useEffect(() => {
    if (filteredUsers.length > 0) {
      setSelectedUser(filteredUsers[0].username);
    } else {
      setSelectedUser('');
    }
    setPassword('');
    setError('');
  }, [role]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const credential = credentials.find(
      u => u.role === role && u.username === selectedUser
    );

    if (credential && credential.password === password) {
      // Find associated store details if role is Store Leader
      let storeDetails = null;
      if (role === 'SL') {
        storeDetails = stores.find(s => s.id === credential.scope);
      }
      
      onLoginSuccess({
        username: credential.username,
        name: credential.name,
        role: credential.role,
        scope: credential.scope,
        region: role === 'SL' ? storeDetails?.region : (role === 'RH' ? credential.scope : (role === 'SA' ? 'JKT' : '')),
        area: role === 'SL' ? storeDetails?.area : (role === 'AC' ? credential.scope : (role === 'SA' ? 'Prayogi' : ''))
      });
    } else {
      setError('Sandi pengaman salah. Silakan coba lagi.');
    }
  };

  const getRoleLabel = (r) => {
    if (r === 'SL') return 'Store Leader (SL)';
    if (r === 'AC') return 'Area Coordinator (AC)';
    if (r === 'RH') return 'Regional Head (RH)';
    return 'Super Admin (SA)';
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      width: '100vw',
      padding: '20px',
      position: 'fixed',
      top: 0,
      left: 0,
      background: 'var(--bg-app)',
      zIndex: 2000
    }}>
      
      <div className="glass-panel" style={{ 
        width: '100%', 
        maxWidth: '450px', 
        padding: '36px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '24px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        
        {/* Logo and Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', textAlign: 'center' }}>
          <div className="brand-logo" style={{ width: '48px', height: '48px', fontSize: '24px' }}>M</div>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', background: 'linear-gradient(to right, #fff, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              MOBENG COCKPIT
            </h2>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.15em', fontWeight: '700', textTransform: 'uppercase', marginTop: '4px' }}>
              Leadership Execution System
            </p>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.08)', 
            border: '1px solid var(--q1-border)', 
            padding: '12px 16px', 
            borderRadius: '10px',
            color: 'var(--q1-color)',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* 1. Select Jabatan */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>Jabatan / Peran</label>
            <div className="role-switcher-container" style={{ padding: '3px' }}>
              <button 
                type="button"
                className={`role-btn ${role === 'SL' ? 'active' : ''}`}
                onClick={() => setRole('SL')}
                style={{ flex: 1, padding: '8px', fontSize: '11px' }}
              >
                SL
              </button>
              <button 
                type="button"
                className={`role-btn ${role === 'AC' ? 'active' : ''}`}
                onClick={() => setRole('AC')}
                style={{ flex: 1, padding: '8px', fontSize: '11px' }}
              >
                AC
              </button>
              <button 
                type="button"
                className={`role-btn ${role === 'RH' ? 'active' : ''}`}
                onClick={() => setRole('RH')}
                style={{ flex: 1, padding: '8px', fontSize: '11px' }}
              >
                RH
              </button>
              <button 
                type="button"
                className={`role-btn ${role === 'SA' ? 'active' : ''}`}
                onClick={() => setRole('SA')}
                style={{ flex: 1, padding: '8px', fontSize: '11px' }}
              >
                SA
              </button>
            </div>
          </div>

          {/* 2. Select User / Outlet */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>
              {role === 'SL' ? 'Pilih Cabang Toko' : (role === 'AC' ? 'Pilih Area Coordinator' : (role === 'RH' ? 'Pilih Regional Head' : 'Pilih Akun Super Admin'))}
            </label>
            <div className="select-wrapper" style={{ width: '100%' }}>
              <select 
                className="custom-select" 
                value={selectedUser} 
                onChange={(e) => setSelectedUser(e.target.value)}
                style={{ width: '100%', padding: '12px 16px' }}
              >
                {filteredUsers.map(user => (
                  <option key={user.username} value={user.username}>
                    {role === 'SL' ? stores.find(s => s.id === user.scope)?.name : user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Input Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>Sandi Pengaman</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="password" 
                className="form-control" 
                placeholder="Masukkan sandi..." 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '40px' }}
                required
              />
              <Key size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Petunjuk Sandi:</span>
              <span style={{ color: 'var(--accent-blue)', fontWeight: '600' }}>
                {role === 'SL' ? 'sl123' : (role === 'AC' ? 'ac123' : (role === 'RH' ? 'rh123' : 'K94592344@'))}
              </span>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', padding: '14px', borderRadius: '12px', marginTop: '10px', fontSize: '15px', justifyContent: 'center' }}
          >
            <Shield size={18} />
            Masuk ke Cockpit
          </button>

        </form>

      </div>
    </div>
  );
}
