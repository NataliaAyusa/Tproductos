import React, { useState, useEffect } from "react";
import "./Admin.css";

const BASE_URL = "http://localhost:8080/api";

const estadoInicialForm = {
  id: null,
  nombre: "",
  precio: "",
  stock: "",
  imagen: "",
  tipo: "Simple",
  categoriaId: "",
};

const Admin = () => {
  const [tabActiva, setTabActiva] = useState("productos");
  const [alfajores, setAlfajores] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [form, setForm] = useState(estadoInicialForm);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  const cargarAlfajores = async () => {
    try {
      const res = await fetch(`${BASE_URL}/alfajores`);
      if (!res.ok) throw new Error("No se pudieron cargar los alfajores.");
      const data = await res.json();
      setAlfajores(Array.isArray(data) ? data : data.content ?? []);
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  };

  const cargarVentas = async () => {
    try {
      const res = await fetch(`${BASE_URL}/ventas`);
      if (!res.ok) return;
      const data = await res.json();
      setVentas(Array.isArray(data) ? data : []);
    } catch {
      
    }
  };

  useEffect(() => {
    cargarAlfajores();
    cargarVentas();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleFormulario = () => {
    if (mostrarFormulario && form.id) {
      setForm(estadoInicialForm);
    }
    setMostrarFormulario((prev) => !prev);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: "", texto: "" });

    const precioNum = Number(form.precio);
    const stockNum = Number(form.stock);

    if (precioNum <= 0) {
      setMensaje({ tipo: "error", texto: "El precio debe ser mayor a cero." });
      return;
    }
    if (stockNum < 0) {
      setMensaje({ tipo: "error", texto: "El stock no puede ser negativo." });
      return;
    }

    setCargando(true);

    const esEdicion = Boolean(form.id);
    const url = esEdicion
      ? `${BASE_URL}/alfajores/${form.id}`
      : `${BASE_URL}/alfajores`;
    const method = esEdicion ? "PUT" : "POST";

    const payload = {
      nombre: form.nombre.trim(),
      precio: precioNum,
      stock: stockNum,
      imagen: form.imagen.trim() || null,
      tipo: form.tipo.trim() || "Clásico",
      ...(form.categoriaId ? { categoria: { id: Number(form.categoriaId) } } : {}),
    };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Error al guardar el alfajor.");
      }

      setMensaje({
        tipo: "ok",
        texto: esEdicion ? "Alfajor actualizado." : "Alfajor creado con éxito.",
      });
      setForm(estadoInicialForm);
      setMostrarFormulario(false);
      await cargarAlfajores();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setCargando(false);
    }
  };

  const handleEditar = (alfajor) => {
    setTabActiva("productos");
    setMostrarFormulario(true);
    setForm({
      id: alfajor.id,
      nombre: alfajor.nombre ?? "",
      precio: alfajor.precio ?? alfajor.monto ?? "",
      stock: alfajor.stock ?? 0,
      imagen: alfajor.imagen ?? "",
      tipo: alfajor.tipo ?? "Clásico",
      categoriaId: alfajor.categoria?.id ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este alfajor?")) return;
    setMensaje({ tipo: "", texto: "" });

    try {
      const res = await fetch(`${BASE_URL}/alfajores/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("No se pudo eliminar el alfajor.");
      setMensaje({ tipo: "ok", texto: "Alfajor eliminado." });
      if (form.id === id) {
        setForm(estadoInicialForm);
        setMostrarFormulario(false);
      }
      await cargarAlfajores();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  };

  const alfajoresFiltrados = alfajores.filter((item) => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      item.nombre?.toLowerCase().includes(q) ||
      item.tipo?.toLowerCase().includes(q) ||
      String(item.id).includes(q)
    );
  });

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div>
          <h1>Control de Stock y Ventas</h1>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab ${tabActiva === "productos" ? "activa" : ""}`}
            onClick={() => setTabActiva("productos")}
          >
            Alfajores ({alfajores.length})
          </button>
          <button
            type="button"
            className={`admin-tab ${tabActiva === "ventas" ? "activa" : ""}`}
            onClick={() => {
              setTabActiva("ventas");
              cargarVentas();
            }}
          >
            Ventas ({ventas.length})
          </button>
        </div>
      </div>

      {mensaje.texto && (
        <div className={`admin-alerta ${mensaje.tipo === "error" ? "error" : "ok"}`}>
          {mensaje.texto}
        </div>
      )}

      {tabActiva === "productos" ? (
        <>
          <div className="admin-toolbar">
            <button
              type="button"
              className={`admin-btn-cargar-card ${mostrarFormulario ? "abierto" : ""}`}
              onClick={handleToggleFormulario}
            >
              <span className="admin-cargar-icono">{mostrarFormulario ? "−" : "+"}</span>
              <span className="admin-cargar-texto">
                {mostrarFormulario ? "Ocultar formulario" : "Cargar producto"}
              </span>
            </button>
          </div>

          {mostrarFormulario && (
            <form className="admin-form" onSubmit={handleSubmit}>
              <h2>{form.id ? `Editando #${form.id}` : "Nuevo alfajor"}</h2>

              <div className="admin-grid-form">
                <label>
                  Nombre
                  <input
                    type="text"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Havanna 70% Cacao"
                    required
                  />
                </label>

                <label>
                  Precio ($)
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    name="precio"
                    value={form.precio}
                    onChange={handleChange}
                    placeholder="1500"
                    required
                  />
                </label>

                <label>
                  Stock
                  <input
                    type="number"
                    min="0"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    placeholder="20"
                    required
                  />
                </label>

                <label>
                  Tipo
                  <input
                    type="text"
                    name="tipo"
                    value={form.tipo}
                    onChange={handleChange}
                    placeholder="Clásico / Triple / Maicena"
                  />
                </label>

                <label>
                  ID Categoría (opcional)
                  <input
                    type="number"
                    min="1"
                    name="categoriaId"
                    value={form.categoriaId}
                    onChange={handleChange}
                    placeholder="Ej: 1"
                  />
                </label>

                <label>
                  URL de imagen
                  <input
                    type="text"
                    name="imagen"
                    value={form.imagen}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </label>
              </div>

              <div className="admin-form-acciones">
                <button
                  type="button"
                  className="admin-btn-secundario"
                  onClick={() => {
                    setForm(estadoInicialForm);
                    setMostrarFormulario(false);
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="admin-btn-primario" disabled={cargando}>
                  {cargando
                    ? "Guardando..."
                    : form.id
                    ? "Guardar cambios"
                    : "Agregar alfajor"}
                </button>
              </div>
            </form>
          )}

          <div className="admin-filtro-wrapper">
            <label htmlFor="buscador-alfajores" className="admin-buscador-label">
              Buscar alfajor
            </label>
            <div className="admin-buscador-box">
              <input
                id="buscador-alfajores"
                type="text"
                className="admin-buscador"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, tipo o ID..."
              />
              {busqueda && (
                <button
                  type="button"
                  className="admin-buscador-limpiar"
                  onClick={() => setBusqueda("")}
                  title="Limpiar búsqueda"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          <div className="admin-tabla-wrapper">
            <table className="admin-tabla">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Alfajor</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alfajoresFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="admin-vacio">
                      {alfajores.length === 0
                        ? "No hay alfajores cargados todavía."
                        : "No hay alfajores que coincidan con la búsqueda."}
                    </td>
                  </tr>
                ) : (
                  alfajoresFiltrados.map((item) => {
                    const precio = Number(item.precio ?? item.monto ?? 0);
                    return (
                      <tr key={item.id}>
                        <td>#{item.id}</td>
                        <td className="admin-celda-prod">
                          {item.imagen && (
                            <img src={item.imagen} alt={item.nombre} className="admin-thumb" />
                          )}
                          <span>{item.nombre}</span>
                        </td>
                        <td>${precio.toFixed(2)}</td>
                        <td>
                          <span className={`admin-stock ${item.stock <= 0 ? "sin-stock" : ""}`}>
                            {item.stock ?? 0}
                          </span>
                        </td>
                        <td className="admin-celda-acciones">
                          <button
                            type="button"
                            className="admin-btn-editar"
                            onClick={() => handleEditar(item)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="admin-btn-borrar"
                            onClick={() => handleEliminar(item.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="admin-tabla-wrapper">
          <table className="admin-tabla">
            <thead>
              <tr>
                <th>ID Venta</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Ítems</th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="4" className="admin-vacio">
                    Todavía no hay ventas registradas o el endpoint GET /api/ventas no está activo.
                  </td>
                </tr>
              ) : (
                ventas.map((v) => (
                  <tr key={v.id}>
                    <td>#{v.id}</td>
                    <td>{v.fecha || v.createdAt || "-"}</td>
                    <td>${Number(v.total ?? 0).toFixed(2)}</td>
                    <td>{Array.isArray(v.detalles) ? v.detalles.length : "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Admin;