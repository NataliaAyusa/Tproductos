import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import "./Carrito.css";

const API_URL = "http://localhost:8080/api/ventas/confirmar";

const Carrito = () => {
  const {
    items,
    cambiarCantidad,
    quitarDelCarrito,
    vaciarCarrito,
    totalUnidades,
    totalPrecio,
  } = useCart();

  const [compraConfirmada, setCompraConfirmada] = useState(false);
  const [errorCompra, setErrorCompra] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleConfirmarCompra = async () => {
    if (items.length === 0 || enviando) return;

    setErrorCompra("");
    setEnviando(true);

    const payload = {
      items: items.map(({ alfajor, cantidad }) => ({
        alfajorId: alfajor.id,
        cantidad,
      })),
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const mensajeError = await response.text();
        throw new Error(mensajeError || "No se pudo confirmar la compra.");
      }

      vaciarCarrito();
      setCompraConfirmada(true);
    } catch (error) {
      setErrorCompra(error.message || "Error de conexión con el servidor.");
    } finally {
      setEnviando(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="carrito-container carrito-vacio">
        <h2>Tu carrito está vacío</h2>
        <p>
          {compraConfirmada
            ? "¡Listo! Registramos tu compra y actualizamos el stock. Si querés seguir mirando alfajores, volvé al catálogo."
            : "Todavía no agregaste alfajores. Entrá al detalle de alguno para sumar unidades."}
        </p>
        <Link to="/Productos">
          <button type="button" className="carrito-btn-primario">
            Ver alfajores
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="carrito-container">
      <div className="carrito-header">
        <h1>Tu Carrito</h1>
        <span className="carrito-badge">
          {totalUnidades} {totalUnidades === 1 ? "unidad" : "unidades"}
        </span>
      </div>

      <div className="carrito-lista">
        {items.map(({ alfajor, cantidad }) => {
          const precioUnitario = Number(alfajor.precio ?? alfajor.monto ?? 0);
          const subtotal = precioUnitario * cantidad;
          const stockMax = Number(alfajor.stock ?? 99);

          return (
            <div key={alfajor.id} className="carrito-item">
              <img
                src={alfajor.imagen || "https://via.placeholder.com/90"}
                alt={alfajor.nombre}
                className="carrito-item-img"
              />

              <div className="carrito-item-info">
                <h3>{alfajor.nombre}</h3>
                <p className="carrito-item-precio">
                  Precio unitario: ${precioUnitario.toFixed(2)}
                </p>
                <p className="carrito-item-subtotal">
                  Subtotal: <strong>${subtotal.toFixed(2)}</strong>
                </p>
              </div>

              <div className="carrito-item-controles">
                <button
                  type="button"
                  className="carrito-btn-cant"
                  onClick={() => cambiarCantidad(alfajor.id, cantidad - 1)}
                  aria-label="Restar unidad"
                >
                  -
                </button>
                <span className="carrito-cant-valor">{cantidad}</span>
                <button
                  type="button"
                  className="carrito-btn-cant"
                  onClick={() => cambiarCantidad(alfajor.id, cantidad + 1)}
                  disabled={cantidad >= stockMax}
                  aria-label="Sumar unidad"
                >
                  +
                </button>

                <button
                  type="button"
                  className="carrito-btn-quitar"
                  onClick={() => quitarDelCarrito(alfajor.id)}
                >
                  Quitar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="carrito-resumen">
        <div className="carrito-total-fila">
          <span>Total a pagar:</span>
          <strong className="carrito-total-monto">
            ${totalPrecio.toFixed(2)}
          </strong>
        </div>

        {errorCompra && (
          <p
            className="carrito-error"
            style={{ color: "#b91c1c", marginBottom: "12px", fontWeight: 500 }}
          >
            {errorCompra}
          </p>
        )}

        <div className="carrito-acciones">
          <button
            type="button"
            className="carrito-btn-secundario"
            onClick={vaciarCarrito}
            disabled={enviando}
          >
            Vaciar carrito
          </button>

          <button
            type="button"
            className="carrito-btn-primario"
            onClick={handleConfirmarCompra}
            disabled={enviando}
          >
            {enviando ? "Confirmando..." : "Confirmar compra"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Carrito;