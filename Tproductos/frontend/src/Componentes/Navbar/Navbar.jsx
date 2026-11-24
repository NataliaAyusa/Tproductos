import React from 'react'
import './Navbar.css'
import LogoImage from '../../assets/logoalfajor.png'
import { Link } from 'react-router-dom'
import { useCart } from '../Context/CartContext' 

const Navbar = () => {
  const { totalUnidades } = useCart() 

  return (
    <div className="Cont-navbar">
      <nav className="Navbar">
        
        <Link to="/" className="logo-link">
          <img src={LogoImage} alt="Logo de Alfajores" className="logo" />
        </Link>

        <div className="nav-links">
          <Link to="/Productos" className="nav-item">
            Catálogo
          </Link>

          <Link to="/Info" className="nav-item">
            ¿Quiénes Somos?
          </Link>

          <Link to="/Carrito" className="nav-carrito-btn" aria-label="Ver carrito">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalUnidades > 0 && (
              <span className="nav-carrito-badge">{totalUnidades}</span>
            )}
          </Link>
        </div>
      </nav>
    </div>
  )
}

export default Navbar