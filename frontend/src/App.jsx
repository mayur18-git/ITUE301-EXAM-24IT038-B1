import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import AgentRoute from './components/AgentRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import React, { Suspense } from 'react';

const AgentPanel = React.lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
          <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
          <Route
            path="/agent"
            element={
              <AgentRoute>
                <Suspense fallback={<div>Loading agent tools…</div>}>
                  <AgentPanel />
                </Suspense>
              </AgentRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
