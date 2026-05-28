import React, { useState } from 'react';
import { 
  Plus, Check, MessageSquare, AlertTriangle, Calendar, User, CheckSquare, CornerDownRight, X 
} from 'lucide-react';
import { stores } from '../data/mockData';

export default function EisenhowerMatrix({ 
  currentRole, 
  selectedStoreId, 
  selectedArea, 
  selectedRegion, 
  tasks, 
  setTasks,
  selectedTask,
  setSelectedTask
}) {
  
  // State for modals and form inputs
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskQuad, setNewTaskQuad] = useState(1);

  // If role is AC or RH, let them select a specific store within their area/region to inspect
  const [storeReviewId, setStoreReviewId] = useState("");

  // Determine which stores are visible to the current user
  const storesInScope = stores.filter(store => {
    if (currentRole === 'SL') return store.id === selectedStoreId;
    if (currentRole === 'AC') return store.area === selectedArea;
    if (currentRole === 'RH' || currentRole === 'SA') return store.region === selectedRegion;
    return false;
  });

  // Effective store ID being viewed
  const effectiveStoreId = currentRole === 'SL' 
    ? selectedStoreId 
    : (storeReviewId || (storesInScope[0]?.id || ""));

  // Set default store review ID if it's empty or out of scope
  React.useEffect(() => {
    if (currentRole !== 'SL' && storesInScope.length > 0) {
      const isStillInScope = storesInScope.some(s => s.id === storeReviewId);
      if (!isStillInScope) {
        setStoreReviewId(storesInScope[0].id);
      }
    }
  }, [currentRole, selectedArea, selectedRegion]);

  // Filter tasks for the selected store
  const storeTasks = tasks.filter(task => task.storeId === effectiveStoreId);

  // Split tasks by Eisenhower quadrants
  const getTasksByQuadrant = (quad) => {
    return storeTasks.filter(task => task.quadrant === quad);
  };

  // Add a new task (Only SL can do this)
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask = {
      id: 'task-' + Date.now(),
      storeId: effectiveStoreId,
      title: newTaskTitle,
      description: newTaskDesc,
      quadrant: parseInt(newTaskQuad),
      status: 'pending',
      source: 'user',
      createdAt: new Date().toISOString().split('T')[0],
      approved: false,
      comments: []
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskQuad(1);
    setIsModalOpen(false);
  };

  // Toggle completion status of a task
  const handleToggleTask = (taskId, e) => {
    e.stopPropagation(); // Avoid opening the detail modal
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        return { 
          ...task, 
          status: task.status === 'completed' ? 'pending' : 'completed',
          // Auto approve if it's user source and completed, but audits need AC approval
          approved: task.source === 'user' ? (task.status !== 'completed') : false 
        };
      }
      return task;
    }));
  };

  // Add comment (Available to all roles SL, AC, RH)
  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;

    const senderName = currentRole === 'SL' 
      ? 'Store Leader' 
      : (currentRole === 'AC' ? 'Area Coordinator' : (currentRole === 'RH' ? 'Regional Head' : 'Super Admin'));

    const comment = {
      role: currentRole,
      senderName: `${senderName} (${stores.find(s => s.id === effectiveStoreId)?.name || 'Mobeng'})`,
      text: newComment,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const updatedTasks = tasks.map(task => {
      if (task.id === selectedTask.id) {
        const updatedTask = { ...task, comments: [...task.comments, comment] };
        setSelectedTask(updatedTask); // Update active modal state
        return updatedTask;
      }
      return task;
    });

    setTasks(updatedTasks);
    setNewComment("");
  };

  // Approve a completed task (Only AC or RH can do this)
  const handleApproveTask = (taskId) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        const updatedTask = { ...task, approved: true };
        setSelectedTask(updatedTask); // Update active modal state
        return updatedTask;
      }
      return task;
    });
    setTasks(updatedTasks);
  };

  // Delete a task (Only SL can delete user tasks, audit tasks cannot be deleted)
  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter(task => task.id !== taskId));
    setSelectedTask(null);
  };

  const getQuadrantName = (num) => {
    if (num === 1) return "I. Penting & Mendesak (DO)";
    if (num === 2) return "II. Penting & Tak Mendesak (SCHEDULE)";
    if (num === 3) return "III. Mendesak & Tak Penting (DELEGATE)";
    return "IV. Tak Penting & Tak Mendesak (ELIMINATE)";
  };

  const viewedStoreName = stores.find(s => s.id === effectiveStoreId)?.name || "";

  return (
    <div className="matrix-container">
      
      {/* Matrix Sub-Header (Filtering for AC/RH) */}
      <div className="matrix-header">
        <div>
          <h2 style={{ fontSize: '18px' }}>
            Matriks Eisenhower: <span style={{ color: 'var(--accent-teal)' }}>{viewedStoreName}</span>
          </h2>
          {currentRole !== 'SL' && (
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Anda meninjau sebagai <strong>{currentRole === 'AC' ? 'Area Coordinator' : (currentRole === 'RH' ? 'Regional Head' : 'Super Admin')}</strong>
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {currentRole !== 'SL' && (
            <div className="select-wrapper">
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginRight: '8px' }}>Pilih Toko Binaan:</span>
              <select 
                className="custom-select" 
                value={effectiveStoreId} 
                onChange={(e) => setStoreReviewId(e.target.value)}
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

          {currentRole === 'SL' && (
            <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} />
              Tambah Tugas Prioritas
            </button>
          )}
        </div>
      </div>

      {/* The 2x2 Matrix Grid */}
      <div className="matrix-grid">
        
        {/* Quadrant 1 */}
        <div className="glass-panel quadrant-box q1">
          <div className="quadrant-header">
            <div className="quadrant-title-group">
              <AlertTriangle size={18} style={{ color: 'var(--q1-color)' }} />
              <h3 className="quadrant-title">{getQuadrantName(1)}</h3>
            </div>
            <span className="quadrant-badge">{getTasksByQuadrant(1).length} Tugas</span>
          </div>
          <div className="task-list">
            {getTasksByQuadrant(1).map(task => (
              <TaskCard key={task.id} task={task} onToggle={(e) => handleToggleTask(task.id, e)} onClick={() => setSelectedTask(task)} />
            ))}
          </div>
        </div>

        {/* Quadrant 2 */}
        <div className="glass-panel quadrant-box q2">
          <div className="quadrant-header">
            <div className="quadrant-title-group">
              <Calendar size={18} style={{ color: 'var(--q2-color)' }} />
              <h3 className="quadrant-title">{getQuadrantName(2)}</h3>
            </div>
            <span className="quadrant-badge">{getTasksByQuadrant(2).length} Tugas</span>
          </div>
          <div className="task-list">
            {getTasksByQuadrant(2).map(task => (
              <TaskCard key={task.id} task={task} onToggle={(e) => handleToggleTask(task.id, e)} onClick={() => setSelectedTask(task)} />
            ))}
          </div>
        </div>

        {/* Quadrant 3 */}
        <div className="glass-panel quadrant-box q3">
          <div className="quadrant-header">
            <div className="quadrant-title-group">
              <CheckSquare size={18} style={{ color: 'var(--q3-color)' }} />
              <h3 className="quadrant-title">{getQuadrantName(3)}</h3>
            </div>
            <span className="quadrant-badge">{getTasksByQuadrant(3).length} Tugas</span>
          </div>
          <div className="task-list">
            {getTasksByQuadrant(3).map(task => (
              <TaskCard key={task.id} task={task} onToggle={(e) => handleToggleTask(task.id, e)} onClick={() => setSelectedTask(task)} />
            ))}
          </div>
        </div>

        {/* Quadrant 4 */}
        <div className="glass-panel quadrant-box q4">
          <div className="quadrant-header">
            <div className="quadrant-title-group">
              <X size={18} style={{ color: 'var(--q4-color)' }} />
              <h3 className="quadrant-title">{getQuadrantName(4)}</h3>
            </div>
            <span className="quadrant-badge">{getTasksByQuadrant(4).length} Tugas</span>
          </div>
          <div className="task-list">
            {getTasksByQuadrant(4).map(task => (
              <TaskCard key={task.id} task={task} onToggle={(e) => handleToggleTask(task.id, e)} onClick={() => setSelectedTask(task)} />
            ))}
          </div>
        </div>

      </div>

      {/* Modal 1: Create New Task (Only SL) */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <button className="modal-close" onClick={() => setIsModalOpen(false)}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '18px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
              Tambah Tugas Prioritas Baru
            </h3>
            
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Judul Tugas</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Misal: Follow up komplain ban mobil Honda Civic" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Deskripsi Detail</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="Tuliskan latar belakang masalah, sasaran kerja, dan tindakan yang harus diambil." 
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  style={{ resize: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Kuadran Prioritas</label>
                <div className="select-wrapper">
                  <select 
                    className="custom-select" 
                    value={newTaskQuad}
                    onChange={(e) => setNewTaskQuad(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value={1}>Kuadran I: Penting & Mendesak (Kerjakan Langsung)</option>
                    <option value={2}>Kuadran II: Penting & Tak Mendesak (Jadwalkan/Latih)</option>
                    <option value={3}>Kuadran III: Mendesak & Tak Penting (Delegasikan)</option>
                    <option value={4}>Kuadran IV: Tak Penting & Tak Mendesak (Hilangkan/Tunda)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Batal</button>
                <button type="submit" className="btn-primary">Simpan Tugas</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Task Detail & Collaborative Review */}
      {selectedTask && (
        <div className="modal-overlay" onClick={() => setSelectedTask(null)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <button className="modal-close" onClick={() => setSelectedTask(null)}>
              <X size={20} />
            </button>
            
            {/* Task Quadrant Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
              <span className={`status-${selectedTask.quadrant === 1 ? 'bad' : selectedTask.quadrant === 2 ? 'good' : 'warn'}`}>
                ●
              </span>
              {getQuadrantName(selectedTask.quadrant)}
            </div>

            {/* Task Title & Status */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: '4px' }}>
              <h3 style={{ fontSize: '20px', lineHeight: '1.3' }}>
                {selectedTask.title}
              </h3>
              <span style={{ 
                background: selectedTask.status === 'completed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: selectedTask.status === 'completed' ? 'var(--accent-teal)' : 'var(--q1-color)',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '700',
                textTransform: 'uppercase'
              }}>
                {selectedTask.status === 'completed' ? 'Selesai' : 'Tertunda'}
              </span>
            </div>

            {/* Description */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-light)', fontSize: '14px', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
              {selectedTask.description || "Tidak ada deskripsi detail untuk tugas ini."}
            </div>

            {/* Metadata (Source and Approval status) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', fontSize: '13px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <span>Sumber: <strong className={selectedTask.source === 'audit' ? 'status-bad' : 'status-good'}>
                  {selectedTask.source === 'audit' ? 'TEMUAN AUDIT AC' : 'INPUTAN TOKO'}
                </strong></span>
                <span>Dibuat: <strong>{selectedTask.createdAt}</strong></span>
              </div>

              {/* Approval status banner */}
              <div>
                {selectedTask.approved ? (
                  <span className="status-good" style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Check size={16} /> Disetujui Atasan
                  </span>
                ) : selectedTask.status === 'completed' ? (
                  <span className="status-warn" style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    ⌛ Menunggu Approval AC/RH
                  </span>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>Belum diselesaikan</span>
                )}
              </div>
            </div>

            {/* Supervisor Action Bar (AC/RH role actions) */}
            {currentRole !== 'SL' && selectedTask.status === 'completed' && !selectedTask.approved && (
              <div style={{ background: 'rgba(245, 158, 11, 0.06)', padding: '14px', borderRadius: '12px', border: '1px solid hsla(38, 92%, 50%, 0.3)', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Bawahan Anda telah menandai tugas ini selesai. Verifikasi dan berikan persetujuan.
                </div>
                <button 
                  className="btn-primary" 
                  onClick={() => handleApproveTask(selectedTask.id)}
                  style={{ background: 'var(--q3-gradient)', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)' }}
                >
                  <Check size={16} /> Setujui Pekerjaan
                </button>
              </div>
            )}

            {/* Comment Thread (Review & Bimbingan) */}
            <div className="comments-section">
              <h4 style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MessageSquare size={16} />
                Portal Review & Arahan Bimbingan ({selectedTask.comments.length})
              </h4>
              
              <div className="comments-list">
                {selectedTask.comments.length === 0 ? (
                  <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    Belum ada arahan bimbingan dari AC atau RH pada tugas ini.
                  </div>
                ) : (
                  selectedTask.comments.map((comm, idx) => (
                    <div key={idx} className="comment-bubble">
                      <div className="comment-meta">
                        <span className="comment-sender" style={{ color: comm.role === 'SL' ? 'var(--accent-teal)' : 'var(--accent-blue)' }}>
                          {comm.senderName}
                        </span>
                        <span className="comment-date">{comm.date}</span>
                      </div>
                      <div className="comment-text">
                        {comm.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Input Form */}
              <form onSubmit={handleAddComment} className="comment-input-area">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Ketik saran, bimbingan, atau tanggapan..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary" style={{ padding: '10px 16px' }}>
                  Kirim
                </button>
              </form>
            </div>

            {/* Delete button (Only for SL and only for user source tasks) */}
            {currentRole === 'SL' && selectedTask.source === 'user' && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '10px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                <button 
                  type="button" 
                  onClick={() => handleDeleteTask(selectedTask.id)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--q1-color)', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}
                >
                  <X size={16} /> Hapus Tugas
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

// Inner Component: Individual Task Card inside the quadrant lists
function TaskCard({ task, onToggle, onClick }) {
  return (
    <div className={`task-card ${task.status === 'completed' ? 'completed' : ''}`} onClick={onClick}>
      <div className="task-card-header">
        
        {/* Toggle checkbox */}
        <div 
          className={`custom-checkbox ${task.status === 'completed' ? 'checked' : ''}`} 
          onClick={onToggle}
        >
          {task.status === 'completed' && <Check />}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          <span className="task-title">{task.title}</span>
          {!task.status === 'completed' && task.description && (
            <span className="task-description" style={{ textDecoration: 'none' }}>
              {task.description.length > 80 ? task.description.substring(0, 80) + "..." : task.description}
            </span>
          )}
        </div>

      </div>

      <div className="task-meta">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className={`task-badge-source ${task.source}`}>
            {task.source === 'audit' ? 'AUDIT' : 'TOKO'}
          </span>
          {task.status === 'completed' && (
            <span style={{ fontWeight: '700' }} className={task.approved ? 'status-good' : 'status-warn'}>
              {task.approved ? 'Approved' : 'Pending Approval'}
            </span>
          )}
        </div>
        
        {task.comments && task.comments.length > 0 && (
          <span className="task-comment-count">
            <MessageSquare size={10} />
            {task.comments.length} Review
          </span>
        )}
      </div>

    </div>
  );
}
