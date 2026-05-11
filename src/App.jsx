import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Browse from './pages/Browse';
import AnimalProfile from './pages/AnimalProfile';
import Shelters from './pages/Shelters';
import ShelterProfile from './pages/ShelterProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import Contact from './pages/Contact';
import Admin from './pages/Admin';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ScrollToTop />
        <Routes>
          {/* Admin — no Navbar/Footer */}
          <Route path="/admin" element={<Admin />} />

          {/* Public — with Navbar/Footer */}
          <Route path="*" element={
            <>
              <Navbar />
              <main style={{ minHeight: '70vh' }}>
                <Routes>
                  <Route path="/"            element={<Home />} />
                  <Route path="/browse"      element={<Browse />} />
                  <Route path="/animals/:id" element={<AnimalProfile />} />
                  <Route path="/shelters"    element={<Shelters />} />
                  <Route path="/shelters/:id" element={<ShelterProfile />} />
                  <Route path="/login"       element={<Login />} />
                  <Route path="/register"    element={<Register />} />
                  <Route path="/about"       element={<About />} />
                  <Route path="/contact"     element={<Contact />} />
                  <Route path="/dashboard"   element={
                    <ProtectedRoute><Dashboard /></ProtectedRoute>
                  } />
                </Routes>
              </main>
              <Footer />
            </>
          } />
        </Routes>
      </DataProvider>
    </AuthProvider>
  );
}
