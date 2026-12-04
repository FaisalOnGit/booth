import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Home } from './pages/Home';
import { Frame } from './pages/Frame';
import { Camera } from './pages/Camera';
import { Adjust } from './pages/Adjust';
import { Result } from './pages/Result';
import { ManageFrames } from './pages/ManageFrames';
import { About } from './pages/About';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Contact } from './pages/Contact';
import { AnalyticsTracker } from './components/analytics/AnalyticsTracker';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AnalyticsTracker />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/frame" element={<Frame />} />
        <Route path="/admin" element={<ManageFrames />} />
        <Route path="/dashboard" element={<ManageFrames />} />
        <Route path="/manage" element={<Navigate to="/admin" replace />} />
        <Route path="/camera" element={<Camera />} />
        <Route path="/adjust" element={<Adjust />} />
        <Route path="/result" element={<Result />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
