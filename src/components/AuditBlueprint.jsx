import React, { useState } from 'react';
import { 
  ClipboardCheck, CheckCircle2, AlertTriangle, FileSpreadsheet, ShieldAlert, BadgeCheck 
} from 'lucide-react';
import { stores, auditCategories } from '../data/mockData';

export default function AuditBlueprint({ 
  currentRole, 
  selectedStoreId, 
  selectedArea, 
  selectedRegion, 
  tasks, 
  setTasks 
}) {
  
  // Select which store to audit (for AC/RH)
  const [auditStoreId, setAuditStoreId] = useState("");
  
  // Local state for checklist selections: { itemId: 'pass' | 'fail' }
  const [selections, setSelections] = useState({});
  const [notification, setNotification] = useState(null);

  // Stores under current supervisor scope
  const storesInScope = stores.filter(store => {
    if (currentRole === 'SL') return store.id === selectedStoreId;
    if (currentRole === 'AC') return store.area === selectedArea;
    if (currentRole === 'RH' || currentRole === 'SA') return store.region === selectedRegion;
    return false;
  });

  const effectiveStoreId = currentRole === 'SL' 
    ? selectedStoreId 
    : (auditStoreId || (storesInScope[0]?.id || ""));

  // Reset store selection on role/area swap
  React.useEffect(() => {
    if (currentRole !== 'SL' && storesInScope.length > 0) {
      const isInScope = storesInScope.some(s => s.id === auditStoreId);
      if (!isInScope) {
        setAuditStoreId(storesInScope[0].id);
        setSelections({}); // Reset checklist on store swap
      }
    }
  }, [currentRole, selectedArea, selectedRegion]);

  const activeStoreName = stores.find(s => s.id === effectiveStoreId)?.name || "";

  // Handle pass/fail button click
  const handleChoice = (itemId, choice) => {
    setSelections({
      ...selections,
      [itemId]: choice
    });
  };

  // Submit audit
  const handleSaveAudit = () => {
    // 1. Calculate Score
    let totalItems = 0;
    let passItems = 0;
    const failedQuestions = [];

    auditCategories.forEach(category => {
      category.items.forEach(item => {
        totalItems++;
        const state = selections[item.id] || 'pass'; // default to pass if not specified
        if (state === 'pass') {
          passItems++;
        } else {
          failedQuestions.push({
            question: item.question,
            categoryName: category.name
          });
        }
      });
    });

    const score = Math.round((passItems / totalItems) * 100);

    // 2. Generate Tasks for FAIL items
    let tasksAdded = 0;
    const newTasksToInject = [];

    failedQuestions.forEach(item => {
      // Check if this task already exists for this store in tasks
      const taskTitle = `Perbaikan Kualitas: ${item.question}`;
      const taskExists = tasks.some(t => t.storeId === effectiveStoreId && t.title.includes(item.question));

      if (!taskExists) {
        tasksAdded++;
        newTasksToInject.push({
          id: 'task-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
          storeId: effectiveStoreId,
          title: `Perbaikan Kualitas: ${item.question} [TEMUAN AUDIT]`,
          description: `Audit Standard Kualitas (${item.categoryName}) gagal untuk kriteria ini. Segera lakukan investigasi, perbaikan fisik/operasional toko, dan laporkan progres bimbingan kepada AC.`,
          quadrant: 1, // Urgent & Important (Remedial Action)
          status: 'pending',
          source: 'audit',
          createdAt: new Date().toISOString().split('T')[0],
          approved: false,
          comments: [
            {
              role: currentRole,
              senderName: `${currentRole === 'AC' ? 'Area Coordinator' : (currentRole === 'RH' ? 'Regional Head' : 'Super Admin')}`,
              text: `Audit Standard Kualitas menemukan kriteria ini gagal. Harap lakukan koordinasi dan perbaikan segera.`,
              date: new Date().toISOString().replace('T', ' ').substring(0, 16)
            }
          ]
        });
      }
    });

    if (newTasksToInject.length > 0) {
      setTasks([...newTasksToInject, ...tasks]);
    }

    // 3. Show Success Notification
    setNotification({
      score,
      tasksAdded,
      failedCount: failedQuestions.length
    });

    // Clear notification after 6 seconds
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  return (
    <div className="audit-container">
      
      {/* Header and selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardCheck size={20} style={{ color: 'var(--accent-blue)' }} />
            Audit Standar Kualitas Blueprint
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {currentRole === 'SL' 
              ? `Toko Aktif: ${activeStoreName}`
              : `Lakukan evaluasi standar kepatuhan fisik, hospitality, & kebersihan outlet.`}
          </p>
        </div>

        {currentRole !== 'SL' && (
          <div className="select-wrapper">
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginRight: '8px' }}>Pilih Toko untuk Diaudit:</span>
            <select 
              className="custom-select" 
              value={effectiveStoreId} 
              onChange={(e) => {
                setAuditStoreId(e.target.value);
                setSelections({}); // Reset
              }}
              style={{ padding: '8px 30px 8px 12px', fontSize: '13px' }}
            >
              {storesInScope.map(store => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Notification Banner */}
      {notification && (
        <div style={{ 
          background: notification.score >= 85 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
          border: `1px solid ${notification.score >= 85 ? 'var(--accent-teal)' : 'var(--q1-color)'}`,
          padding: '16px 20px', 
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          animation: 'slideUp 0.3s ease-out'
        }}>
          {notification.score >= 85 ? (
            <BadgeCheck size={36} className="status-good" style={{ flexShrink: 0 }} />
          ) : (
            <ShieldAlert size={36} className="status-bad" style={{ flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: '700' }}>
              Audit Selesai Disimpan! Skor Kepatuhan: <span className={notification.score >= 85 ? 'status-good' : 'status-bad'}>{notification.score}%</span>
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {notification.failedCount === 0 
                ? "Hebat! Semua kriteria memenuhi Service Blueprint Mobeng." 
                : `${notification.failedCount} kriteria gagal. Sistem otomatis membuat ${notification.tasksAdded} tugas perbaikan di Kuadran I (Penting & Mendesak) milik Store Leader ${activeStoreName}.`}
            </p>
          </div>
        </div>
      )}

      {/* Role-Specific View */}
      {currentRole === 'SL' ? (
        // Store Leader View (Read Only Score & Instruction)
        <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <FileSpreadsheet size={48} style={{ color: 'var(--text-muted)' }} />
          <h3 style={{ fontSize: '18px' }}>Pengisian Audit Khusus Untuk Area Coordinator & Regional Head</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '500px', lineHeight: '1.6' }}>
            Store Leader dapat melihat tugas korektif yang masuk secara otomatis di dalam <strong>Matriks Eisenhower</strong> apabila Area Coordinator menemukan standar kualitas yang gagal saat kunjungan.
          </p>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px 24px', borderRadius: '12px', border: '1px solid var(--border-light)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} className="status-good" />
            Skor Kepatuhan Terakhir: <strong>88% (Kategori: Baik)</strong>
          </div>
        </div>
      ) : (
        // AC / RH Interactive Audit View
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="audit-grid">
            {auditCategories.map(category => (
              <div key={category.id} className="glass-panel audit-section">
                <h3 className="audit-section-title">{category.name}</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {category.items.map(item => {
                    const activeChoice = selections[item.id] || 'pass';
                    return (
                      <div key={item.id} className="audit-item-row">
                        <span className="audit-item-question">{item.question}</span>
                        
                        <div className="audit-choice-group">
                          <button 
                            className={`audit-choice-btn pass ${activeChoice === 'pass' ? 'active' : ''}`}
                            onClick={() => handleChoice(item.id, 'pass')}
                          >
                            Lolos
                          </button>
                          <button 
                            className={`audit-choice-btn fail ${activeChoice === 'fail' ? 'active' : ''}`}
                            onClick={() => handleChoice(item.id, 'fail')}
                          >
                            Gagal
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Action button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button className="btn-primary" onClick={handleSaveAudit} style={{ padding: '14px 28px', fontSize: '15px' }}>
              Simpan Hasil Audit & Sinkronisasi Matriks
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
