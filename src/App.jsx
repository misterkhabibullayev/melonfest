import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AuthProvider } from './context/AuthContext';
import { RootLayout } from './layouts/RootLayout';
import { HomePage } from './pages/HomePage';

const EmptyRoute = () => null;

export default function App() {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<EmptyRoute />} />
            <Route path="gallery" element={<EmptyRoute />} />
            <Route path="news" element={<EmptyRoute />} />
            <Route path="news/:id" element={<EmptyRoute />} />
            <Route path="contents" element={<EmptyRoute />} />
            <Route path="nomination" element={<EmptyRoute />} />
            <Route path="contact" element={<EmptyRoute />} />
            <Route path="login" element={<EmptyRoute />} />
            <Route path="*" element={<EmptyRoute />} />
          </Route>
        </Routes>
      </AuthProvider>
    </AccessibilityProvider>
  );
}
