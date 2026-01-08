/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const ProductionContext = createContext();

export function ProductionProvider({ children }) {
  const [entries, setEntries] = useState([]);

  const addEntry = (entry) => {
    const newEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...entry,
      status: 'Pending'
    };
    setEntries(prev => [...prev, newEntry]);
    return newEntry;
  };

  const updateEntry = (id, updates) => {
    setEntries(prev =>
      prev.map(entry => entry.id === id ? { ...entry, ...updates } : entry)
    );
  };

  const resetEntries = () => {
    setEntries([]);
  };

  return (
    <ProductionContext.Provider value={{ entries, addEntry, updateEntry, resetEntries }}>
      {children}
    </ProductionContext.Provider>
  );
}

export function useProduction() {
  const context = useContext(ProductionContext);
  if (!context) {
    throw new Error('useProduction must be used within ProductionProvider');
  }
  return context;
}

