import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import EstadisticasAdmin from "./EstadisticasAdmin";
import "./Admin.css";

const BASE_URL = "http://localhost:8080/api";
const OPCION_NUEVA = "__nueva__";
const REGEX_SOLO_LETRAS = /^[\p{L}\s-]+$/u;

const estadoInicialForm = {
  id: null,
  nombre: "",
  precio: "",
  stock: "",
  pesoGramos: "",
  imagen: "",
  tipo: "Simple",
  categoriaId: "",
  marcaId: "",
  nuevaCategoriaCobertura: "",
  nuevaCategoriaRelleno: "",
  nuevaMarcaNombre: "",
};

const obtenerEtiquetaCategoria = (categoria) => {
  if (!categoria) return "";
  if (categoria.nombre) return categoria.nombre;
  const partes = [categoria.cobertura, categoria.relleno].filter(Boolean);
  return partes.length > 0 ? partes.join(" - ") : `Categoría #${categoria.id}`;
};

const Admin = () => {
  const navigate = useNavigate();
  const [tabActiva, setTabActiva] = useState("productos");
  const [alfajores, setAlfajores] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [form, setForm] = useState(estadoInicialForm);
  const [errorTipo, setErrorTipo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  const getAuthHeaders = useCallback((includeJson = false) => {
    const token = localStorage.getItem("token");
    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, []);

  const manejarSesionVencida = useCallback((status) => {
    if (status === 401 || status === 403) {
      console.warn("Respuesta con estado:", status, "en ruta protegida");
      return true;
    }
    return false;
  }, []);

  const cargarAlfajores = useCallback(async () => {
    try {
      const res = await fetch(`${BASE_URL}/alfajores`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("No se pudieron cargar los alfajores.");
      const data = await res.json();
      setAlfajores(Array.isArray(data) ? data : data.content ?? []);
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }, [getAuthHeaders]);

  const cargarVentas = useCallback(async () => {
    try {
      const res = await fetch(`${BASE_URL}/ventas`, {
        headers: getAuthHeaders(),
      });
      if (manejarSesionVencida(res.status)) return;
      if (!res.ok) return;
      const data = await res.json();
      setVentas(Array.isArray(data) ? data : []);
    } catch {
      // Silencioso si falla la carga inicial
    }
  }, [getAuthHeaders, manejarSesionVencida]);

  const cargarCategoriasYMarcas = useCallback(async () => {
    try {
      const [resCat, resMar] = await Promise.all([
        fetch(`${BASE_URL}/categorias`, { headers: getAuthHeaders() }),
        fetch(`${BASE_URL}/marcas`, { headers: getAuthHeaders() }),
      ]);
      if (resCat.ok) {
        const dataCat = await resCat.json();
        setCategorias(Array.isArray(dataCat) ? dataCat : dataCat.content ?? []);
      }
      if (resMar.ok) {
        const dataMar = await resMar.json();
        setMarcas(Array.isArray(dataMar) ? dataMar : dataMar.content ?? []);
      }
    } catch (err) {
      console.error("Error cargando marcas/categorías:", err);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    cargarAlfajores();
    cargarVentas();
    cargarCategoriasYMarcas();
  }, [navigate, cargarAlfajores, cargarVentas, cargarCategoriasYMarcas]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "tipo") {
      const teniaNumeros = /[0-9]/.test(value);
      const sinNumeros = value.replace(/[0-9]/g, "");

      if (teniaNumeros) {
        setErrorTipo("El campo tipo no puede contener números.");
      } else if (sinNumeros.trim() && !REGEX_SOLO_LETRAS.test(sinNumeros.trim())) {
        setErrorTipo("El campo tipo solo admite letras, espacios o guiones.");
      } else {
        setErrorTipo("");
      }

      setForm((prev) => ({ ...prev, tipo: sinNumeros }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetearFormulario = () => {
    setForm(estadoInicialForm);
    setErrorTipo("");
    setMostrarFormulario(false);
  };

  const handleToggleFormulario = () => {
    if (mostrarFormulario && form.id) {
      setForm(estadoInicialForm);
      setErrorTipo("");
    }
    setMostrarFormulario((prev) => !prev);
  };

  const crearMarcaNueva = async (nombreNuevo) => {
    const nombreLimpio = nombreNuevo.trim();
    if (!nombreLimpio) {
      throw new Error("Ingresá un nombre para crear la marca.");
    }

    const res = await fetch(`${BASE_URL}/marcas`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ nombre: nombreLimpio }),
    });

    if (manejarSesionVencida(res.status)) {
      return null;
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "No se pudo crear la marca.");
    }

    return await res.json();
  };

  const crearCategoriaNueva = async (cobertura, relleno) => {
    const coberturaLimpia = cobertura.trim();
    const rellenoLimpio = relleno.trim();
    if (!coberturaLimpia || !rellenoLimpio) {
      throw new Error("Ingresá cobertura y relleno para crear la categoría.");
    }

    const res = await fetch(`${BASE_URL}/categorias`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        cobertura: coberturaLimpia,
        relleno: rellenoLimpio,
      }),
    });

    if (manejarSesionVencida(res.status)) {
      return null;
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "No se pudo crear la categoría.");
    }

    return await res.json();
  };

  const tipoLimpio = form.tipo.trim();
  const tieneNombre = form.nombre.trim().length > 0;
  const tienePrecioValido = form.precio !== "" && Number(form.precio) > 0;
  const tieneTipoValido =
    tipoLimpio.length > 0 &&
    !/[0-9]/.test(tipoLimpio) &&
    REGEX_SOLO_LETRAS.test(tipoLimpio);
  const tieneCategoriaValida =
    form.categoriaId === OPCION_NUEVA
      ? form.nuevaCategoriaCobertura.trim().length > 0 &&
        form.nuevaCategoriaRelleno.trim().length > 0
      : Boolean(form.categoriaId);
  const tieneMarcaValidaSiNueva =
    form.marcaId === OPCION_NUEVA ? form.nuevaMarcaNombre.trim().length > 0 : true;

  const formularioValido =
    tieneNombre &&
    tienePrecioValido &&
    tieneTipoValido &&
    tieneCategoriaValida &&
    tieneMarcaValidaSiNueva;

  const botonBloqueado = cargando || !formularioValido;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (botonBloqueado) return;

    setMensaje({ tipo: "", texto: "" });

    const precioNum = Number(form.precio);
    const stockNum = form.stock === "" ? 0 : Number(form.stock);
    const pesoNum = form.pesoGramos === "" ? null : Number(form.pesoGramos);

    if (precioNum <= 0) {
      setMensaje({ tipo: "error", texto: "El precio debe ser mayor a cero." });
      return;
    }
    if (stockNum < 0) {
      setMensaje({ tipo: "error", texto: "El stock no puede ser negativo." });
      return;
    }
    if (pesoNum !== null && (Number.isNaN(pesoNum) || pesoNum <= 0)) {
      setMensaje({ tipo: "error", texto: "El peso en gramos debe ser mayor a cero." });
      return;
    }
    if (!tieneTipoValido) {
      setErrorTipo("El campo tipo es obligatorio y no puede contener números.");
      setMensaje({ tipo: "error", texto: "Revisá el campo tipo: no puede contener números." });
      return;
    }

    setCargando(true);

    try {
      let marcaIdFinal = form.marcaId;
      if (form.marcaId === OPCION_NUEVA) {
        const marcaCreada = await crearMarcaNueva(form.nuevaMarcaNombre);
        if (!marcaCreada) return;
        marcaIdFinal = marcaCreada.id;
        setMarcas((prev) => [...prev, marcaCreada]);
      }

      let categoriaIdFinal = form.categoriaId;
      if (form.categoriaId === OPCION_NUEVA) {
        const categoriaCreada = await crearCategoriaNueva(
          form.nuevaCategoriaCobertura,
          form.nuevaCategoriaRelleno
        );
        if (!categoriaCreada) return;
        categoriaIdFinal = categoriaCreada.id;
        setCategorias((prev) => [...prev, categoriaCreada]);
      }

      const esEdicion = Boolean(form.id);
      const url = esEdicion
        ? `${BASE_URL}/alfajores/${form.id}`
        : `${BASE_URL}/alfajores`;
      const method = esEdicion ? "PUT" : "POST";

      const payload = {
        nombre: form.nombre.trim(),
        precio: precioNum,
        stock: stockNum,
        pesoGramos: pesoNum,
        imagen: form.imagen.trim() || null,
        tipo: tipoLimpio || "Simple",
        ...(categoriaIdFinal ? { categoria: { id: Number(categoriaIdFinal) } } : {}),
        marca: marcaIdFinal ? { id: Number(marcaIdFinal) } : null,
      };

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });

      if (manejarSesionVencida(res.status)) return;

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Error al guardar el alfajor.");
      }

      setMensaje({
        tipo: "ok",
        texto: esEdicion ? "Alfajor actualizado." : "Alfajor creado con éxito.",
      });
      resetearFormulario();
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
    setErrorTipo("");
    setForm({
      id: alfajor.id,
      nombre: alfajor.nombre ?? "",
      precio: alfajor.precio ?? alfajor.monto ?? "",
      stock: alfajor.stock ?? 0,
      pesoGramos: alfajor.pesoGramos ?? alfajor.peso_gramos ?? "",
      imagen: alfajor.imagen ?? "",
      tipo: alfajor.tipo ?? "Simple",
      categoriaId: alfajor.categoria?.id ?? "",
      marcaId: alfajor.marca?.id ?? "",
      nuevaCategoriaCobertura: "",
      nuevaCategoriaRelleno: "",
      nuevaMarcaNombre: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este alfajor?")) return;
    setMensaje({ tipo: "", texto: "" });

    try {
      const res = await fetch(`${BASE_URL}/alfajores/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (manejarSesionVencida(res.status)) return;

      if (!res.ok) throw new Error("No se pudo eliminar el alfajor.");
      setMensaje({ tipo: "ok", texto: "Alfajor eliminado." });
      if (form.id === id) {
        resetearFormulario();
      }
      await cargarAlfajores();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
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
          <button
            type="button"
            className="admin-tab"
            onClick={() => navigate("/")}
          >
            Ver tienda
          </button>
          <button
            type="button"
            className="admin-tab"
            onClick={handleLogout}
          >
            Cerrar sesión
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
            <form className="admin-form" onSubmit={handleSubmit} noValidate>
              <h2>{form.id ? `Editando #${form.id}` : "Nuevo alfajor"}</h2>

              <div className="admin-grid-form">
                <label>
                  Nombre *
                  <input
                    type="text"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Havanna 70% Cacao"
                  />
                </label>

                <label>
                  Precio ($) *
                  <input
                    type="number"
                    step="0.01"
                    min="20"
                    name="precio"
                    className="sin-spinner"
                    value={form.precio}
                    onChange={handleChange}
                    placeholder="1500"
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
                  />
                </label>

                <label>
                  Peso (g)
                  <input
                    type="number"
                    min="1"
                    name="pesoGramos"
                    value={form.pesoGramos}
                    onChange={handleChange}
                    placeholder="Ej: 55"
                  />
                </label>

                <label>
                  Tipo *
                  <input
                    type="text"
                    name="tipo"
                    value={form.tipo}
                    onChange={handleChange}
                    placeholder="Simple / Triple / Maicena"
                  />
                  {errorTipo && <small className="admin-error-campo">{errorTipo}</small>}
                </label>

                <label>
                  Categoría *
                  <select
                    name="categoriaId"
                    value={form.categoriaId}
                    onChange={handleChange}
                  >
                    <option value="">Seleccionar categoría...</option>
                    <option value={OPCION_NUEVA}>+ Nueva categoría...</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {obtenerEtiquetaCategoria(c)}
                      </option>
                    ))}
                  </select>
                  {form.categoriaId === OPCION_NUEVA && (
                    <>
                      <input
                        type="text"
                        name="nuevaCategoriaCobertura"
                        value={form.nuevaCategoriaCobertura}
                        onChange={handleChange}
                        placeholder="Cobertura (ej: Chocolate negro)"
                      />
                      <input
                        type="text"
                        name="nuevaCategoriaRelleno"
                        value={form.nuevaCategoriaRelleno}
                        onChange={handleChange}
                        placeholder="Relleno (ej: Dulce de leche)"
                      />
                    </>
                  )}
                </label>

                <label>
                  Marca (opcional)
                  <select
                    name="marcaId"
                    value={form.marcaId}
                    onChange={handleChange}
                  >
                    <option value="">Sin marca...</option>
                    <option value={OPCION_NUEVA}>+ Nueva marca...</option>
                    {marcas.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nombre}
                      </option>
                    ))}
                  </select>
                  {form.marcaId === OPCION_NUEVA && (
                    <input
                      type="text"
                      name="nuevaMarcaNombre"
                      value={form.nuevaMarcaNombre}
                      onChange={handleChange}
                      placeholder="Nombre de la nueva marca"
                    />
                  )}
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
                  onClick={resetearFormulario}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn-primario"
                  disabled={botonBloqueado}
                  aria-disabled={botonBloqueado}
                  style={{
                    opacity: botonBloqueado ? 0.45 : 1,
                    cursor: botonBloqueado ? "not-allowed" : "pointer",
                  }}
                >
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

          <div
            className="admin-tabla-wrapper"
            style={{ maxHeight: "430px", overflowY: "auto" }}
          >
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
        <>
          <EstadisticasAdmin ventas={ventas} />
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
                  ventas.map((v) => {
                    const montoTotal = Number(v.totalCompra ?? v.total ?? 0);
                    const fechaFormateada = v.fecha
                      ? new Date(v.fecha).toLocaleString("es-AR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })
                      : "-";

                    return (
                      <tr key={v.id}>
                        <td>#{v.id}</td>
                        <td>{fechaFormateada}</td>
                        <td>${montoTotal.toFixed(2)}</td>
                        <td>{Array.isArray(v.detalles) ? v.detalles.length : "-"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Admin;