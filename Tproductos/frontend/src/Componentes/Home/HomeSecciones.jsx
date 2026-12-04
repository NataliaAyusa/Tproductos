import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./HomeSecciones.css";

const BASE_URL = "http://localhost:8080/api";
const UMBRAL_STOCK_BAJO = 8;

const HomeSecciones = ({ onAgregarAlCarrito }) => {
  const navigate = useNavigate();
  const [todosLosAlfajores, setTodosLosAlfajores] = useState([]);
  const [ultimasUnidades, setUltimasUnidades] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [marcaSeleccionada, setMarcaSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatosInicio = async () => {
      try {
        const [resAlf, resMar] = await Promise.all([
          fetch(`${BASE_URL}/alfajores`),
          fetch(`${BASE_URL}/marcas`),
        ]);

        if (resAlf.ok) {
          const dataAlf = await resAlf.json();
          const listaAlfajores = Array.isArray(dataAlf) ? dataAlf : dataAlf.content ?? [];
          setTodosLosAlfajores(listaAlfajores);

          const disponiblesOrdenados = listaAlfajores
            .filter((item) => Number(item.stock ?? 0) > 0)
            .sort((a, b) => Number(a.stock) - Number(b.stock))
            .slice(0, 4);

          setUltimasUnidades(disponiblesOrdenados);

          if (resMar.ok) {
            const dataMar = await resMar.json();
            const listaMarcas = Array.isArray(dataMar) ? dataMar : dataMar.content ?? [];
            setMarcas(listaMarcas);
          } else {
            const unicas = [];
            const vistas = new Set();
            for (const alf of listaAlfajores) {
              const nombreMarca = alf.marca?.nombre?.trim();
              if (nombreMarca && !vistas.has(nombreMarca.toLowerCase())) {
                vistas.add(nombreMarca.toLowerCase());
                unicas.push({ id: alf.marca?.id ?? nombreMarca, nombre: nombreMarca });
              }
            }
            setMarcas(unicas);
          }
        }
      } catch (err) {
        console.error("Error cargando secciones del inicio:", err);
      } finally {
        setCargando(false);
      }
    };

    cargarDatosInicio();
  }, []);

  const toggleMarca = (nombreMarca) => {
    setMarcaSeleccionada((prev) =>
      prev && prev.toLowerCase() === nombreMarca.toLowerCase() ? null : nombreMarca
    );
  };

  const alfajoresDeMarca = marcaSeleccionada
    ? todosLosAlfajores.filter(
        (alf) =>
          alf.marca?.nombre?.trim().toLowerCase() ===
          marcaSeleccionada.trim().toLowerCase()
      )
    : [];

  return (
    <section className="home-secciones-wrap">
      {/* 1. LOS QUE MÁS VUELAN */}
      {!cargando && ultimasUnidades.length > 0 && (
        <div className="home-bloque">
          <div className="home-bloque-header">
            <div>
              <span className="home-eyebrow">● STOCK EN TIEMPO REAL</span>
              <h2 className="home-titulo">Los que más vuelan</h2>
            </div>
          </div>

          <div className="home-grid-stock">
            {ultimasUnidades.map((item) => {
              const precio = Number(item.precio ?? item.monto ?? 0);
              const nombreMarca = item.marca?.nombre || "CLÁSICO";
              const stockNum = Number(item.stock ?? 0);

              return (
                <article key={item.id} className="home-card-producto">
                  <div className="home-card-img-box">
                    {stockNum <= UMBRAL_STOCK_BAJO && (
                      <span className="home-badge-stock">
                        ¡Quedan {stockNum}!
                      </span>
                    )}
                    {item.imagen ? (
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="home-card-img"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="home-img-placeholder">Alfajor</span>
                    )}
                  </div>

                  <div className="home-card-body">
                    <span className="home-card-marca">{nombreMarca}</span>
                    <h3 className="home-card-nombre">{item.nombre}</h3>
                    <p className="home-card-precio">
                      ${precio.toLocaleString("es-AR")}
                    </p>

                    <button
                      type="button"
                      className="home-btn-agregar"
                      onClick={() => onAgregarAlCarrito?.(item)}
                    >
                      Agregar al carrito
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. NUESTRAS MARCAS (FILTRA Y PERMITE COMPRAR EN EL MISMO LUGAR) */}
      <div className="home-bloque">
        <div className="home-bloque-header">
          <div>
            <h2 className="home-titulo">Nuestras marcas</h2>
            <p className="home-subtitulo">
              Elegí una marca para ver sus alfajores y agregarlos al carrito
            </p>
          </div>
          {marcaSeleccionada && (
            <button
              type="button"
              className="home-btn-secundario"
              onClick={() => setMarcaSeleccionada(null)}
            >
              Cerrar filtro ({marcaSeleccionada}) ✕
            </button>
          )}
        </div>

        <div className="home-grid-marcas">
          {marcas.map((marca) => {
            const activa =
              marcaSeleccionada &&
              marcaSeleccionada.toLowerCase() === marca.nombre.toLowerCase();

            return (
              <button
                key={marca.id ?? marca.nombre}
                type="button"
                className={`home-btn-marca ${activa ? "activa" : ""}`}
                onClick={() => toggleMarca(marca.nombre)}
              >
                {marca.nombre}
              </button>
            );
          })}
        </div>

        {marcaSeleccionada && (
          <div style={{ marginTop: "24px" }}>
            <h3 className="home-subtitulo" style={{ marginBottom: "14px" }}>
              Alfajores de <strong>{marcaSeleccionada}</strong> ({alfajoresDeMarca.length})
            </h3>

            {alfajoresDeMarca.length === 0 ? (
              <div className="home-vacio">
                Todavía no hay alfajores cargados para {marcaSeleccionada}.
              </div>
            ) : (
              <div className="home-grid-stock">
                {alfajoresDeMarca.map((item) => {
                  const precio = Number(item.precio ?? item.monto ?? 0);
                  const stockNum = Number(item.stock ?? 0);

                  return (
                    <article key={item.id} className="home-card-producto">
                      <div className="home-card-img-box">
                        {stockNum <= 0 ? (
                          <span className="home-badge-stock">Sin stock</span>
                        ) : (
                          stockNum <= UMBRAL_STOCK_BAJO && (
                            <span className="home-badge-stock">
                              ¡Quedan {stockNum}!
                            </span>
                          )
                        )}
                        {item.imagen ? (
                          <img
                            src={item.imagen}
                            alt={item.nombre}
                            className="home-card-img"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <span className="home-img-placeholder">Alfajor</span>
                        )}
                      </div>

                      <div className="home-card-body">
                        <span className="home-card-marca">{marcaSeleccionada}</span>
                        <h3 className="home-card-nombre">{item.nombre}</h3>
                        <p className="home-card-precio">
                          ${precio.toLocaleString("es-AR")}
                        </p>

                        <button
                          type="button"
                          className="home-btn-agregar"
                          disabled={stockNum <= 0}
                          onClick={() => onAgregarAlCarrito?.(item)}
                        >
                          {stockNum <= 0 ? "Sin stock" : "Agregar al carrito"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. TRADICIÓN ARGENTINA */}
      <div className="home-bloque">
        <div className="home-tradicion-card">
          <div className="home-tradicion-texto">
            <span className="home-pill-tradicion">TRADICIÓN ARGENTINA</span>
            <h2 className="home-tradicion-titulo">
              Más que una golosina, un ritual
            </h2>
            <p>
              Su nombre viene del árabe <em>al-hasú</em>, &ldquo;el relleno&rdquo;: una
              receta que cruzó el Mediterráneo, pasó por Andalucía y llegó a
              América con los colonizadores. En el norte argentino, y sobre todo en
              Tucumán, echó raíces con miel de caña, harina y mucho cariño casero.
            </p>
            <p>
              Con el tiempo se volvió nuestro: dulce de leche, chocolate, maicena
              y coco. Hoy es el clásico de cada merienda, el compañero del mate y
              el cierre perfecto de cualquier sobremesa.
            </p>

            <button
              type="button"
              className="home-btn-principal"
              onClick={() => navigate("/alfajores")}
            >
              Explorar catálogo completo →
            </button>
          </div>

          <div className="home-tradicion-panel">
            <div className="home-dato-item">
              <span className="home-dato-icono">❖</span>
              <div>
                <strong>+100 variedades</strong>
                <span>en catálogo</span>
              </div>
            </div>

            <div className="home-dato-item">
              <span className="home-dato-icono">✦</span>
              <div>
                <strong>Marcas clásicas</strong>
                <span>y lanzamientos</span>
              </div>
            </div>

            <div className="home-dato-item">
              <span className="home-dato-icono">⚡</span>
              <div>
                <strong>Stock actualizado</strong>
                <span>al instante</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeSecciones;