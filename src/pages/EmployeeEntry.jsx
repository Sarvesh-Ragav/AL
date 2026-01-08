import { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import './EmployeeEntry.css';

// Dummy data for machines and parts
const MACHINE_DATA = {
  'Shop 1': ['MCH-01', 'MCH-02', 'MCH-03'],
  'Shop 2': ['MCH-04', 'MCH-05']
};

const PART_DATA = {
  'MCH-01': ['PRT-101', 'PRT-102'],
  'MCH-02': ['PRT-201', 'PRT-202'],
  'MCH-03': ['PRT-301', 'PRT-302'],
  'MCH-04': ['PRT-401', 'PRT-402'],
  'MCH-05': ['PRT-501', 'PRT-502']
};

const STEPS = {
  SHOP: 'shop',
  SHIFT: 'shift',
  MACHINE: 'machine',
  PART: 'part',
  QUANTITIES: 'quantities',
  SAVE: 'save',
  CONFIRMATION: 'confirmation',
  MY_ENTRIES: 'my_entries'
};

function EmployeeEntry() {
  const { addEntry, entries } = useProduction();
  const [currentStep, setCurrentStep] = useState(STEPS.SHOP);
  const [formData, setFormData] = useState({
    shop: '',
    shift: '',
    machine: '',
    part: '',
    plannedQuantity: '',
    actualQuantity: '',
    rejectedQuantity: ''
  });
  const [errors, setErrors] = useState({});

  // Filter entries for current user (in demo, show all entries)
  const myEntries = entries.filter(entry => entry.status === 'Pending' || entry.status === 'Approved');

  const handleShopSelect = (shop) => {
    setFormData({ ...formData, shop });
    setCurrentStep(STEPS.SHIFT);
  };

  const handleShiftSelect = (shift) => {
    setFormData({ ...formData, shift });
    setCurrentStep(STEPS.MACHINE);
  };

  const handleMachineSelect = (machine) => {
    setFormData({ ...formData, machine, part: '' });
    setCurrentStep(STEPS.PART);
  };

  const handlePartSelect = (part) => {
    setFormData({ ...formData, part });
    setCurrentStep(STEPS.QUANTITIES);
  };

  const handleQuantityChange = (field, value) => {
    const numValue = value === '' ? '' : parseInt(value, 10);
    if (value === '' || (!isNaN(numValue) && numValue >= 0)) {
      setFormData({ ...formData, [field]: value === '' ? '' : numValue });
      setErrors({ ...errors, [field]: '' });
    }
  };

  const validateQuantities = () => {
    const newErrors = {};
    
    if (!formData.plannedQuantity || formData.plannedQuantity <= 0) {
      newErrors.plannedQuantity = 'Planned quantity must be greater than 0';
    }
    
    if (formData.actualQuantity === '' || formData.actualQuantity < 0) {
      newErrors.actualQuantity = 'Actual quantity must be 0 or more';
    }
    
    if (formData.rejectedQuantity === '' || formData.rejectedQuantity < 0) {
      newErrors.rejectedQuantity = 'Rejected quantity must be 0 or more';
    }
    
    if (formData.rejectedQuantity > formData.actualQuantity) {
      newErrors.rejectedQuantity = 'Rejected quantity cannot be more than actual quantity';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateQuantities()) {
      addEntry({
        shop: formData.shop,
        shift: formData.shift,
        machine: formData.machine,
        part: formData.part,
        plannedQuantity: formData.plannedQuantity,
        actualQuantity: formData.actualQuantity,
        rejectedQuantity: formData.rejectedQuantity
      });
      setCurrentStep(STEPS.CONFIRMATION);
    }
  };

  const handleConfirmationOK = () => {
    setCurrentStep(STEPS.MY_ENTRIES);
  };

  const handleNewEntry = () => {
    setFormData({
      shop: '',
      shift: '',
      machine: '',
      part: '',
      plannedQuantity: '',
      actualQuantity: '',
      rejectedQuantity: ''
    });
    setErrors({});
    setCurrentStep(STEPS.SHOP);
  };

  // Step 2.1: Select Shop
  if (currentStep === STEPS.SHOP) {
    return (
      <div className="employee-entry">
        <div className="step-container">
          <h2 className="step-title">Select Your Shop</h2>
          <div className="button-group">
            <button className="large-button" onClick={() => handleShopSelect('Shop 1')}>
              Shop 1
            </button>
            <button className="large-button" onClick={() => handleShopSelect('Shop 2')}>
              Shop 2
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2.2: Select Shift
  if (currentStep === STEPS.SHIFT) {
    return (
      <div className="employee-entry">
        <div className="step-container">
          <h2 className="step-title">Select Your Shift</h2>
          <div className="button-group">
            <button className="large-button" onClick={() => handleShiftSelect('Shift 1')}>
              Shift 1
            </button>
            <button className="large-button" onClick={() => handleShiftSelect('Shift 2')}>
              Shift 2
            </button>
            <button className="large-button" onClick={() => handleShiftSelect('Shift 3')}>
              Shift 3
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2.3: Select Machine
  if (currentStep === STEPS.MACHINE) {
    const machines = MACHINE_DATA[formData.shop] || [];
    return (
      <div className="employee-entry">
        <div className="step-container">
          <h2 className="step-title">Select Machine</h2>
          <p className="step-subtitle">Shop: {formData.shop}</p>
          <div className="button-group">
            {machines.map(machine => (
              <button
                key={machine}
                className="large-button"
                onClick={() => handleMachineSelect(machine)}
              >
                {machine}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 2.4: Select Part
  if (currentStep === STEPS.PART) {
    const parts = PART_DATA[formData.machine] || [];
    return (
      <div className="employee-entry">
        <div className="step-container">
          <h2 className="step-title">Select Part</h2>
          <p className="step-subtitle">Machine: {formData.machine}</p>
          <div className="button-group">
            {parts.map(part => (
              <button
                key={part}
                className="large-button"
                onClick={() => handlePartSelect(part)}
              >
                {part}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 2.5: Enter Quantities
  if (currentStep === STEPS.QUANTITIES) {
    return (
      <div className="employee-entry">
        <div className="step-container">
          <h2 className="step-title">Enter Production Quantities</h2>
          <div className="quantities-form">
            <div className="input-group">
              <label className="input-label">Planned Quantity</label>
              <input
                type="number"
                className={`large-input ${errors.plannedQuantity ? 'error' : ''}`}
                value={formData.plannedQuantity}
                onChange={(e) => handleQuantityChange('plannedQuantity', e.target.value)}
                min="1"
                inputMode="numeric"
              />
              <p className="helper-text">Enter total planned quantity</p>
              {errors.plannedQuantity && (
                <p className="error-text">{errors.plannedQuantity}</p>
              )}
            </div>

            <div className="input-group">
              <label className="input-label">Actual Quantity</label>
              <input
                type="number"
                className={`large-input ${errors.actualQuantity ? 'error' : ''}`}
                value={formData.actualQuantity}
                onChange={(e) => handleQuantityChange('actualQuantity', e.target.value)}
                min="0"
                inputMode="numeric"
              />
              <p className="helper-text">Enter total produced quantity</p>
              {errors.actualQuantity && (
                <p className="error-text">{errors.actualQuantity}</p>
              )}
            </div>

            <div className="input-group">
              <label className="input-label">Rejected Quantity</label>
              <input
                type="number"
                className={`large-input ${errors.rejectedQuantity ? 'error' : ''}`}
                value={formData.rejectedQuantity}
                onChange={(e) => handleQuantityChange('rejectedQuantity', e.target.value)}
                min="0"
                max={formData.actualQuantity}
                inputMode="numeric"
              />
              <p className="helper-text">Enter rejected pieces (if any)</p>
              {errors.rejectedQuantity && (
                <p className="error-text">{errors.rejectedQuantity}</p>
              )}
            </div>

            <button className="large-button save-button" onClick={handleSave}>
              SAVE ENTRY
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2.7: Confirmation
  if (currentStep === STEPS.CONFIRMATION) {
    return (
      <div className="employee-entry">
        <div className="step-container">
          <div className="confirmation-message">
            <h2 className="confirmation-title">Entry submitted successfully.</h2>
            <p className="confirmation-text">Waiting for supervisor approval.</p>
            <button className="large-button" onClick={handleConfirmationOK}>
              OK
            </button>
          </div>
        </div>
      </div>
    );
  }

  // My Entries View
  if (currentStep === STEPS.MY_ENTRIES) {
    return (
      <div className="employee-entry">
        <div className="step-container">
          <h2 className="step-title">My Entries</h2>
          {myEntries.length === 0 ? (
            <p className="no-entries">No entries yet.</p>
          ) : (
            <div className="entries-table-container">
              <table className="entries-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Shift</th>
                    <th>Machine</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myEntries.map(entry => (
                    <tr key={entry.id}>
                      <td>{entry.date}</td>
                      <td>{entry.shift}</td>
                      <td>{entry.machine}</td>
                      <td>
                        <span className={`status-badge status-${entry.status.toLowerCase()}`}>
                          {entry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <button className="large-button" onClick={handleNewEntry}>
            New Entry
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default EmployeeEntry;
