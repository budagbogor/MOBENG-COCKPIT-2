import React, { useState } from 'react';
import { 
  Inbox, CheckCircle2, MessageSquare, AlertCircle, Eye, ArrowRight, UserCheck 
} from 'lucide-react';
import { stores } from '../data/mockData';

export default function Collaboration({ 
  currentRole, 
  selectedStoreId, 
  selectedArea, 
  selectedRegion, 
  tasks, 
  setTasks,
  onViewTaskDetail // callback to open task in detail modal
}) {

  // Stores under current supervisor scope
  const storesInScope = stores.filter(store => {
    if (currentRole === 'SL') return store.id === selectedStoreId;
    if (currentRole === 'AC') return store.area === selectedArea;
    if (currentRole === 'RH' || currentRole === 'SA') return store.region === selectedRegion;
    return false;
  });

  const storesInScopeIds = storesInScope.map(s => s.id);

  // Filter tasks that belong to stores in our scope
  const scopedTasks = tasks.filter(t => storesInScopeIds.includes(t.storeId));

  // AC / RH Review Filters
  const [filterType, setFilterType] = useState('pending_approval'); // 'pending_approval' | 'all_active' | 'recent_comments'

  // Filter tasks based on selected queue filter
  const getFilteredTasks = () => {
    if (filterType === 'pending_approval') {
      return scopedTasks.filter(t => t.status === 'completed' && !t.approved);
    }
    if (filterType === 'recent_comments') {
      return scopedTasks.filter(t => t.comments && t.comments.length > 0);
    }
    return scopedTasks.filter(t => t.status === 'pending');
  };

  const displayTasks = getFilteredTasks();

  const handleApprove = (taskId, e) => {
    e.stopPropagation();
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, approved: true };
      }
      return t;
    }));
  };

  const getStoreName = (storeId) => {
    return stores.find(s => s.id === storeId)?.name || "Mobeng Store";
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Inbox size={20} style={{ color: 'var(--accent-blue)' }} />
            Portal Review & Kolaborasi Wilayah
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {currentRole === 'SL' 
              ? "Lihat umpan balik dan arahan bimbingan dari Area Coordinator."
              : `Kelola kotak masuk koordinasi untuk ${storesInScope.length} Toko Binaan Anda.`}
          </p>
        </div>
      </div>

      {currentRole === 'SL' ? (
        // Store Leader Collaboration View (List of AC Comments on Store's Tasks)
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={16} className="status-good" />
            Catatan Bimbingan Terkini dari Area Coordinator
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {scopedTasks.filter(t => t.comments && t.comments.length > 0).length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                Belum ada catatan review atau arahan khusus untuk toko Anda saat ini.
              </div>
            ) : (
              scopedTasks.filter(t => t.comments && t.comments.length > 0).map(task => {
                const lastComment = task.comments[task.comments.length - 1];
                return (
                  <div 
                    key={task.id} 
                    className="glass-panel"
                    style={{ padding: '16px', cursor: 'pointer', borderLeft: '3px solid var(--accent-blue)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    onClick={() => onViewTaskDetail(task)}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
                        Tugas: {task.title}
                      </span>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        "{lastComment.text}"
                      </p>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Oleh: {lastComment.senderName} • {lastComment.date}
                      </span>
                    </div>
                    <Eye size={18} style={{ color: 'var(--text-muted)', marginLeft: '12px' }} />
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        // Area Coordinator / Regional Head Collaboration View (Inbox Queue)
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Queue Tab Selectors */}
          <div className="view-tabs" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <button 
              className={`tab-btn ${filterType === 'pending_approval' ? 'active' : ''}`}
              onClick={() => setFilterType('pending_approval')}
              style={{ fontSize: '14px', padding: '8px 16px' }}
            >
              <UserCheck size={16} />
              Butuh Approval Anda ({scopedTasks.filter(t => t.status === 'completed' && !t.approved).length})
            </button>
            <button 
              className={`tab-btn ${filterType === 'all_active' ? 'active' : ''}`}
              onClick={() => setFilterType('all_active')}
              style={{ fontSize: '14px', padding: '8px 16px' }}
            >
              <AlertCircle size={16} />
              Tugas Toko Sedang Berjalan ({scopedTasks.filter(t => t.status === 'pending').length})
            </button>
            <button 
              className={`tab-btn ${filterType === 'recent_comments' ? 'active' : ''}`}
              onClick={() => setFilterType('recent_comments')}
              style={{ fontSize: '14px', padding: '8px 16px' }}
            >
              <MessageSquare size={16} />
              Diskusi Aktif ({scopedTasks.filter(t => t.comments && t.comments.length > 0).length})
            </button>
          </div>

          {/* List of Tasks in the Queue */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {displayTasks.length === 0 ? (
              <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                <Inbox size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
                <p>Kotak masuk bersih. Tidak ada tugas dalam kategori ini.</p>
              </div>
            ) : (
              displayTasks.map(task => (
                <div 
                  key={task.id} 
                  className="glass-panel" 
                  style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', cursor: 'pointer' }}
                  onClick={() => onViewTaskDetail(task)}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.05)', color: 'var(--accent-teal)', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                        {getStoreName(task.storeId)}
                      </span>
                      <span style={{ fontSize: '11px', background: 'rgba(239, 68, 68, 0.08)', color: 'var(--q1-color)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>
                        K{task.quadrant}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Dibuat: {task.createdAt}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>{task.title}</h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {task.description && task.description.length > 120 ? task.description.substring(0, 120) + "..." : task.description}
                    </p>

                    {task.comments && task.comments.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--accent-blue)', marginTop: '4px' }}>
                        <MessageSquare size={12} />
                        Komentar terakhir: "{task.comments[task.comments.length-1].text.substring(0, 50)}..."
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {filterType === 'pending_approval' && (
                      <button 
                        className="btn-primary" 
                        onClick={(e) => handleApprove(task.id, e)}
                        style={{ padding: '8px 16px', fontSize: '13px', background: 'var(--q3-gradient)', boxShadow: 'none' }}
                      >
                        Approve
                      </button>
                    )}
                    <button className="btn-secondary" style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Eye size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      )}

    </div>
  );
}
