import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ListaProductos.css';

const SIN_IMAGEN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#f3e8ff"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b2da6" font-family="sans-serif" font-size="15">
        Sin imagen
      </text>
    </svg>`
  );

const ListaProductos = () => {
  const [alfajores, setAlfajores] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  
  // Estados para la paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 8; 

  useEffect(() => {
    fetch('http://localhost:8080/api/alfajores')
      .then(res => res.json())
      .then(data => setAlfajores(data))
      .catch(err => console.error("Error al cargar alfajores:", err));
  }, []);

  // Filtrar por búsqueda y resetear a página 1 si cambia la búsqueda
 const alfajoresFiltrados = alfajores.filter((alfajor) =>
  (alfajor.nombre ?? "").toLowerCase().includes(busqueda.toLowerCase())
);

  // Lógica de paginación
  const indiceUltimo = paginaActual * itemsPorPagina;
  const indicePrimero = indiceUltimo - itemsPorPagina;
  const alfajoresVisibles = alfajoresFiltrados.slice(indicePrimero, indiceUltimo);
  const totalPaginas = Math.ceil(alfajoresFiltrados.length / itemsPorPagina);

  return (
    <div className="catalogo-container">
      <h2>Descubrí tu alfajor favorito</h2>

      <div className="buscador-container">
        <input
          type="text"
          placeholder="Buscar alfajor por nombre..."
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setPaginaActual(1); // Vuelve a la página 1 al buscar
          }}
          className="input-buscador"
        />
      </div>

      <div className="grid-productos">
        {alfajoresVisibles.length > 0 ? (
          alfajoresVisibles.map(alfajor => (
            <div key={alfajor.id} className="card-alfajor">
              
         <img
  src={alfajor.imagen || SIN_IMAGEN}
  alt={alfajor.nombre}
  onError={(e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = SIN_IMAGEN;
  }}
/>
              <h3>{alfajor.nombre}</h3>
              
              <Link to={`/alfajores/${alfajor.id}`}>
                <button className="btn-detalles">Ver detalles</button>
              </Link>
            </div>
          ))
        ) : (
          <p className="no-encontrado">No se encontraron alfajores con ese nombre.</p>
        )}
      </div>

    
      {totalPaginas > 1 && (
        <div className="paginacion-controls">
          <button 
            onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))}
            disabled={paginaActual === 1}
            className="btn-pag"
          >
            Anterior
          </button>
          
          
          {Array.from({ length: totalPaginas }, (_, index) => {
            const numeroPagina = index + 1;
            return (
              <button
                key={numeroPagina}
                onClick={() => setPaginaActual(numeroPagina)}
                className={`btn-pag-num ${paginaActual === numeroPagina ? 'activo' : ''}`}
              >
                {numeroPagina}
              </button>
            );
          })}

          <button 
            onClick={() => setPaginaActual(prev => Math.min(prev + 1, totalPaginas))}
            disabled={paginaActual === totalPaginas}
            className="btn-pag"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

export default ListaProductos;