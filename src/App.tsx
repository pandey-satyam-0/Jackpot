import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SlotGame } from './components/game/SlotGame';
import { SneatAdmin } from './components/admin/SneatAdmin';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Frontend Vegas 777 Slot Machine */}
        <Route path="/" element={<SlotGame />} />

        {/* Sneat Casino Admin Panel */}
        <Route path="/admin" element={<SneatAdmin />} />
        <Route path="/admin.html" element={<Navigate to="/admin" replace />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
