import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './DetalleProducto.css'
import { Link } from 'react-router-dom';

const DetalleProducto = () => {
  const { id } = useParams(); 
  const navigate = useNavigate(); 
  const [product, setProduct] = useState(null);

  useEffect(() => {
    console.log("DetalleProducto: Intentando cargar para ID (string de URL):", id);
    const productIdNum = parseInt(id); 
    console.log("DetalleProducto: ID numérico para buscar:", productIdNum);


    fetch("/data.json") 
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok ' + response.statusText);
        }
        return response.json();
      })
      .then(data => {
       
        const foundProduct = data.find(p => p.id === productIdNum); 
        if (foundProduct) {
          setProduct(foundProduct);
          console.log("DetalleProducto: Producto encontrado:", foundProduct.name);
        } else {
          
          console.warn(`DetalleProducto: Producto con ID ${id} no encontrado en data.json. Redirigiendo.`);
          navigate('/');
        }
      })
      .catch(error => {
        console.error("DetalleProducto: Error fetching product details:", error);
        navigate('/'); 
      });
  }, [id, navigate]); 

  if (!product) {
    return (
      <div className="loading-state">
        <p>Cargando detalles del alfajor</p>
      </div>
    );
  }

  return (
    <div className="detalle-producto-container">
      <Link to="/">
      <button className="back-button">
        Volver a la lista
      </button>
      </Link>

      <div className="detalle-producto-card">
        <img className="detalle-img" src={product.urlimg} alt={product.name} /> 
        <div className="detalle-info">
          <h1 className="detalle-name">{product.name}</h1>
          <p className="detalle-price">Precio: ${product.precio}</p>
        </div>
      </div>
    </div>
  );
};

export default DetalleProducto