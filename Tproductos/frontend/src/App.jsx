import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Componentes/Navbar/Navbar';
import { CartProvider } from './Componentes/Context/CartContext';
import './App.css';

function App() {
  return (
    <CartProvider>
      <Navbar />
      <main className="content-area">
        <Outlet />
      </main>
      <footer><p>&copy; Top Alfajores</p></footer>
    </CartProvider>
  );
}

export default App;