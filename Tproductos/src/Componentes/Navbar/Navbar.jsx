import './Navbar.css' 
import LogoImage from '../../assets/logoalfajor.png'
import { Link } from 'react-router-dom'

const Navbar = () => {
  return (
    <div className="Cont-navbar">
        <nav className="Navbar">
        <img src={LogoImage} alt="Logo de Alfajores" className="logo"/>
        <Link to='/Info'>
            <h2>¿Quienes Somos?</h2>
        </Link>
        </nav>
    </div>
  )
}

export default Navbar