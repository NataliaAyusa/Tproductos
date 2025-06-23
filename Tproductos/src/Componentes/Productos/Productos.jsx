import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom";
import './Productos.css'
const Productos = () => {
    const [productos, setProductos] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
       fetch("/data.json")
       .then((response) => response.json())
       .then((data) => setProductos(data))
    }, [])
    
    const handleVerDetalles = (id) => {
        console.log("Navegando a:", `/producto/${id}`); // Esto te ayudará a depurar en la consola
        navigate(`/producto/${id}`); // Navega a la ruta de detalle con el ID del producto
      };
      return (
        // Asumo que tu Home.jsx ya tiene el div que envuelve a <Productos />
        // como se veía en la imagen image_070654.png
        <>
          {productos.map((producto) => {
            return (
              <div className="card" key={producto.id}>
                {/* Usamos product.urlimg que es lo que tienes en tu data.json */}
                <img className="card-img" src={producto.urlimg} alt={producto.name} />
                <h3>{producto.name}</h3>
                {/* <h4 className="card-price">{producto.precio}</h4> Este es el precio que quieres quitar del inicio */}
                <button
                  className="Button"
                  onClick={() => handleVerDetalles(producto.id)}
                >
                  Ver detalles
                </button>
              </div>
            );
          })}
        </>
      );
    };
    
    export default Productos;