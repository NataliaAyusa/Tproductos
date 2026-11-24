import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom";
import './Productos.css'

const Productos = () => {
    const [productos, setProductos] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        // Apuntamos directamente al endpoint que acabamos de probar en el navegador
        fetch("http://localhost:8080/api/alfajores")
            .then((response) => response.json())
            .then((data) => {
                console.log("Datos desde la API:", data);
                setProductos(data);
            })
            .catch((error) => console.error("Error al conectar con la API:", error));
    }, [])
    
    const handleVerDetalles = (id) => {
        navigate(`/producto/${id}`);
    };

    return (
        <div className="product-card-conteiner">
            {productos.length === 0 ? (
                <p style={{ textAlign: "center", width: "100%", marginTop: "50px" }}>
                    Cargando alfajores...
                </p>
            ) : (
                productos.map((producto) => (
                    <div className="card" key={producto.id}>
                        {/* Como en tu JSON muchas imágenes vienen como null, ponemos una por defecto */}
                        <img 
                            className="card-img" 
                            src={producto.imagen || "https://via.placeholder.com/150"} 
                            alt={producto.nombre} 
                        />
                        
                        <h3>{producto.nombre}</h3>
                        
                        <button
                            className="card-button"
                            onClick={() => handleVerDetalles(producto.id)}
                        >
                            Ver detalles
                        </button>
                    </div>
                ))
            )}
        </div>
    );
};

export default Productos;