import { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import './SupervisorReview.css';

function SupervisorReview() {
  const { entries, updateEntry } = useProduction();
  const [editingEntry, setEditingEntry] = useState(null);
  const [editForm, setEditForm] = useState({
    plannedQuantity: '',
    actualQuantity: '',
    rejectedQuantity: ''
  });
  const [editErrors, setEditErrors] = useState({});
  const [filters, setFilters] = useState({
    shop: '',
    shift: ''
  });
  const [showMessage, setShowMessage] = useState({ type: '', text: '' });

  // Get unique shops and shifts for filters
  const shops = [...new Set(entries.map(e => e.shop))].sort();
  const shifts = [...new Set(entries.map(e => e.shift))].sort();

  // Filter entries
  let filteredEntries = entries.filter(entry => {
    if (filters.shop && entry.shop !== filters.shop) return false;
    if (filters.shift && entry.shift !== filters.shift) return false;
    return true;
  });

  // Sort entries: Pending first, then Approved, then Rejected
  const statusOrder = { 'Pending': 0, 'Approved': 1, 'Rejected': 2 };
  filteredEntries = [...filteredEntries].sort((a, b) => {
    return statusOrder[a.status] - statusOrder[b.status];
  });

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setEditForm({
      plannedQuantity: entry.plannedQuantity.toString(),
      actualQuantity: entry.actualQuantity.toString(),
      rejectedQuantity: entry.rejectedQuantity.toString()
    });
    setEditErrors({});
  };

  const handleEditChange = (field, value) => {
    const numValue = value === '' ? '' : parseInt(value, 10);
    if (value === '' || (!isNaN(numValue) && numValue >= 0)) {
      setEditForm({ ...editForm, [field]: value === '' ? '' : numValue });
      setEditErrors({ ...editErrors, [field]: '' });
    }
  };

  const validateEditForm = () => {
    const newErrors = {};
    
    if (!editForm.plannedQuantity || editForm.plannedQuantity <= 0) {
      newErrors.plannedQuantity = 'Planned quantity must be greater than 0';
    }
    
    if (editForm.actualQuantity === '' || editForm.actualQuantity < 0) {
      newErrors.actualQuantity = 'Actual quantity must be 0 or more';
    }
    
    if (editForm.rejectedQuantity === '' || editForm.rejectedQuantity < 0) {
      newErrors.rejectedQuantity = 'Rejected quantity must be 0 or more';
    }
    
    if (editForm.rejectedQuantity > editForm.actualQuantity) {
      newErrors.rejectedQuantity = 'Rejected quantity cannot be more than actual quantity';
    }
    
    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveEdit = () => {
    if (validateEditForm()) {
      updateEntry(editingEntry.id, {
        plannedQuantity: parseInt(editForm.plannedQuantity, 10),
        actualQuantity: parseInt(editForm.actualQuantity, 10),
        rejectedQuantity: parseInt(editForm.rejectedQuantity, 10)
      });
      setEditingEntry(null);
      setEditForm({ plannedQuantity: '', actualQuantity: '', rejectedQuantity: '' });
      showConfirmation('success', 'Entry updated successfully.');
    }
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
    setEditForm({ plannedQuantity: '', actualQuantity: '', rejectedQuantity: '' });
    setEditErrors({});
  };

  const handleApprove = (entry) => {
    updateEntry(entry.id, { status: 'Approved' });
    showConfirmation('success', 'Entry approved successfully.');
  };

  const handleReject = (entry) => {
    updateEntry(entry.id, { status: 'Rejected' });
    showConfirmation('info', 'Entry rejected.');
  };

  const showConfirmation = (type, text) => {
    setShowMessage({ type, text });
    setTimeout(() => {
      setShowMessage({ type: '', text: '' });
    }, 3000);
  };

  return (
    <div className="supervisor-review">
      <div className="review-container">
        <h2 className="page-title">Supervisor Review</h2>

        {showMessage.text && (
          <div className={`message-banner message-${showMessage.type}`}>
            {showMessage.text}
          </div>
        )}

        {/* Filters */}
        <div className="filters-section">
          <div className="filter-group">
            <label className="filter-label">Filter by Shop:</label>
            <select
              className="filter-select"
              value={filters.shop}
              onChange={(e) => setFilters({ ...filters, shop: e.target.value })}
            >
              <option value="">All Shops</option>
              {shops.map(shop => (
                <option key={shop} value={shop}>{shop}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Filter by Shift:</label>
            <select
              className="filter-select"
              value={filters.shift}
              onChange={(e) => setFilters({ ...filters, shift: e.target.value })}
            >
              <option value="">All Shifts</option>
              {shifts.map(shift => (
                <option key={shift} value={shift}>{shift}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Entries Table */}
        {filteredEntries.length === 0 ? (
          <div className="no-entries">
            <p>No entries found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="entries-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Shop</th>
                  <th>Shift</th>
                  <th>Machine</th>
                  <th>Part</th>
                  <th>Planned Qty</th>
                  <th>Actual Qty</th>
                  <th>Rejected Qty</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map(entry => (
                  <tr key={entry.id} className={`row-status-${entry.status.toLowerCase()}`}>
                    <td>{entry.date}</td>
                    <td>{entry.shop}</td>
                    <td>{entry.shift}</td>
                    <td>{entry.machine}</td>
                    <td>{entry.part}</td>
                    <td>{entry.plannedQuantity}</td>
                    <td>{entry.actualQuantity}</td>
                    <td>{entry.rejectedQuantity}</td>
                    <td>
                      <span className={`status-badge status-${entry.status.toLowerCase()}`}>
                        {entry.status}
                      </span>
                    </td>
                    <td className="actions-cell">
                      {entry.status === 'Pending' ? (
                        <div className="action-buttons">
                          <button
                            className="action-btn edit-btn"
                            onClick={() => handleEdit(entry)}
                          >
                            EDIT
                          </button>
                          <button
                            className="action-btn approve-btn"
                            onClick={() => handleApprove(entry)}
                          >
                            APPROVE
                          </button>
                          <button
                            className="action-btn reject-btn"
                            onClick={() => handleReject(entry)}
                          >
                            REJECT
                          </button>
                        </div>
                      ) : (
                        <span className="locked-status">
                          {entry.status === 'Approved' ? 'Approved' : 'Rejected'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Edit Modal */}
        {editingEntry && (
          <div className="modal-overlay" onClick={handleCancelEdit}>
            <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="modal-title">Edit Entry</h3>
              <p className="modal-subtitle">
                {editingEntry.date} • {editingEntry.shop} • {editingEntry.shift} • {editingEntry.machine} • {editingEntry.part}
              </p>
              
              <div className="edit-form">
                <div className="edit-input-group">
                  <label className="edit-label">Planned Quantity</label>
                  <input
                    type="number"
                    className={`edit-input ${editErrors.plannedQuantity ? 'error' : ''}`}
                    value={editForm.plannedQuantity}
                    onChange={(e) => handleEditChange('plannedQuantity', e.target.value)}
                    min="1"
                  />
                  {editErrors.plannedQuantity && (
                    <p className="edit-error">{editErrors.plannedQuantity}</p>
                  )}
                </div>

                <div className="edit-input-group">
                  <label className="edit-label">Actual Quantity</label>
                  <input
                    type="number"
                    className={`edit-input ${editErrors.actualQuantity ? 'error' : ''}`}
                    value={editForm.actualQuantity}
                    onChange={(e) => handleEditChange('actualQuantity', e.target.value)}
                    min="0"
                  />
                  {editErrors.actualQuantity && (
                    <p className="edit-error">{editErrors.actualQuantity}</p>
                  )}
                </div>

                <div className="edit-input-group">
                  <label className="edit-label">Rejected Quantity</label>
                  <input
                    type="number"
                    className={`edit-input ${editErrors.rejectedQuantity ? 'error' : ''}`}
                    value={editForm.rejectedQuantity}
                    onChange={(e) => handleEditChange('rejectedQuantity', e.target.value)}
                    min="0"
                    max={editForm.actualQuantity}
                  />
                  {editErrors.rejectedQuantity && (
                    <p className="edit-error">{editErrors.rejectedQuantity}</p>
                  )}
                </div>

                <div className="modal-actions">
                  <button className="modal-btn cancel-btn" onClick={handleCancelEdit}>
                    Cancel
                  </button>
                  <button className="modal-btn save-btn" onClick={handleSaveEdit}>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SupervisorReview;
