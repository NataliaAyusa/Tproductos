import { createContext, useContext, useState, useEffect, useMemo } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "alfajores_carrito";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      return guardado ? JSON.parse(guardado) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora errores de almacenamiento
    }
  }, [items]);

  const agregarAlCarrito = (alfajor, cantidad = 1) => {
    const stockMax = Number(alfajor.stock ?? 0);
    const cantAgregar = Math.max(Number(cantidad) || 1, 1);
    if (stockMax <= 0) return;

    const precioUnitario = Number(alfajor.precio ?? alfajor.monto ?? 0);
    const productoNormalizado = { ...alfajor, precio: precioUnitario };

    setItems((prev) => {
      const existe = prev.find((item) => item.alfajor.id === alfajor.id);
      if (existe) {
        const nuevaCant = Math.min(existe.cantidad + cantAgregar, stockMax);
        return prev.map((item) =>
          item.alfajor.id === alfajor.id
            ? { ...item, cantidad: nuevaCant, alfajor: productoNormalizado }
            : item
        );
      }
      return [
        ...prev,
        { alfajor: productoNormalizado, cantidad: Math.min(cantAgregar, stockMax) },
      ];
    });
  };

  const cambiarCantidad = (alfajorId, nuevaCantidad) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.alfajor.id !== alfajorId) return item;
          const stockMax = Number(item.alfajor.stock ?? 0);
          if (nuevaCantidad <= 0) return null;
          return { ...item, cantidad: Math.min(nuevaCantidad, stockMax) };
        })
        .filter(Boolean)
    );
  };

  const quitarDelCarrito = (alfajorId) => {
    setItems((prev) => prev.filter((item) => item.alfajor.id !== alfajorId));
  };

  const vaciarCarrito = () => setItems([]);

  const totalUnidades = useMemo(
    () => items.reduce((acc, item) => acc + item.cantidad, 0),
    [items]
  );

  const totalPrecio = useMemo(
    () =>
      items.reduce(
        (acc, item) => acc + Number(item.alfajor.precio ?? item.alfajor.monto ?? 0) * item.cantidad,
        0
      ),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        agregarAlCarrito,
        cambiarCantidad,
        quitarDelCarrito,
        vaciarCarrito,
        totalUnidades,
        totalPrecio,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}