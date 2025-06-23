import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Componentes/Navbar/Navbar'
import './App.css'


function App() {
  return (
    <>
      <Navbar /> 
      <main className="content-area"> 
        <Outlet /> 
      </main>
       <footer><p>&copy; Top Alfajores</p></footer>
    </>
  );
}

export default App;