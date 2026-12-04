import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Componentes/Navbar/Navbar';
import { CartProvider } from './Componentes/Context/CartContext';
import './App.css';

function App() {
  const location = useLocation();
  const rutaActual = location.pathname.toLowerCase();
  const esVistaAdmin = rutaActual.startsWith('/admin') || rutaActual.startsWith('/login');

  return (
    <CartProvider>
      {!esVistaAdmin && <Navbar />}
      <main className="content-area">
        <Outlet />
      </main>
      {!esVistaAdmin && (
        <footer>
          <p>&copy; Top Alfajores</p>
        </footer>
      )}
    </CartProvider>
  );
}

export default App;