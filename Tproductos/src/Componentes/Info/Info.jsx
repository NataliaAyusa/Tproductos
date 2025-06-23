import React from 'react';
import { Link } from 'react-router-dom';
import './Info.css'; // Asegúrate de que este archivo CSS exista y esté en la misma carpeta

const Info = () => {
  return (
    <div className="contenedor-principal"> 
      <div className="caja-info"> 
        <h1>En Top Alfajor, somos revendedores especializados y tus expertos en la selección de los alfajores de marca más queridos y reconocidos.</h1>
        <p>Desde Tucumán, nos dedicamos a reunir lo mejor de la industria alfajorera argentina para que disfrutes de esos sabores clásicos y las novedades de tus marcas favoritas.</p>
        <p>No somos solo un punto de venta; somos curadores de placer. Sabemos que hay un alfajor perfecto para cada momento y cada gusto,
             y por eso nos esforzamos en ofrecerte una variedad cuidadosamente elegida de las marcas que ya conocés y amás. 💋</p>
      </div>

      <div className="contenedor-boton"> 
        <Link to="/">
          <button className="back-button">Volver a la lista</button> 
        </Link>
      </div>
    </div>
  );
};

export default Info;