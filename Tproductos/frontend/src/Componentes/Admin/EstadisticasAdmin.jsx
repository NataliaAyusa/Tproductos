import React, { useMemo } from "react";
import "./EstadisticasAdmin.css";

const formatearMoneda = (valor) => {
  const numero = Number(valor) || 0;
  return `$${numero.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const EstadisticasAdmin = ({ ventas = [] }) => {
  const estadisticas = useMemo(() => {
    let recaudacionTotal = 0;
    let totalUnidadesVendidas = 0;
    const mapaAlfajores = new Map();

    for (const venta of ventas) {
      recaudacionTotal += Number(venta.totalCompra ?? venta.total ?? 0);

      const detalles = Array.isArray(venta.detalles) ? venta.detalles : [];
      for (const det of detalles) {
        const cantidad = Number(det.cantidad ?? 0);
        const precioUnitario = Number(
          det.precioUnitario ?? det.alfajor?.precio ?? 0
        );
        const subtotal = cantidad * precioUnitario;

        totalUnidadesVendidas += cantidad;

        const alfajorId =
          det.alfajor?.id ?? det.alfajorId ?? det.alfajor?.nombre ?? "sin-id";
        const nombreAlfajor =
          det.alfajor?.nombre ?? `Alfajor #${alfajorId}`;
        const imagenAlfajor = det.alfajor?.imagen ?? "";

        const actual = mapaAlfajores.get(alfajorId) || {
          id: alfajorId,
          nombre: nombreAlfajor,
          imagen: imagenAlfajor,
          unidades: 0,
          recaudado: 0,
        };

        actual.unidades += cantidad;
        actual.recaudado += subtotal;
        if (!actual.imagen && imagenAlfajor) {
          actual.imagen = imagenAlfajor;
        }

        mapaAlfajores.set(alfajorId, actual);
      }
    }

    const rankingAlfajores = Array.from(mapaAlfajores.values()).sort((a, b) => {
      if (b.unidades !== a.unidades) return b.unidades - a.unidades;
      return b.recaudado - a.recaudado;
    });

    return {
      recaudacionTotal,
      cantidadVentas: ventas.length,
      totalUnidadesVendidas,
      top3: rankingAlfajores.slice(0, 3),
    };
  }, [ventas]);

  const { recaudacionTotal, cantidadVentas, totalUnidadesVendidas, top3 } =
    estadisticas;
  const primero = top3[0] || null;
  const restoTop = top3.slice(1);

  return (
    <section className="est-wrapper" aria-label="Estadísticas de ventas">
      <div className="est-kpis-grid">
        <div className="est-kpi-card">
          <span className="est-kpi-label">Recaudación total</span>
          <strong className="est-kpi-valor">
            {formatearMoneda(recaudacionTotal)}
          </strong>
          <span className="est-kpi-sub">
            {cantidadVentas} {cantidadVentas === 1 ? "venta" : "ventas"}
          </span>
        </div>

        <div className="est-kpi-card">
          <span className="est-kpi-label">Unidades vendidas</span>
          <strong className="est-kpi-valor">{totalUnidadesVendidas}</strong>
          <span className="est-kpi-sub">Alfajores entregados</span>
        </div>
      </div>

      <div className="est-top-panel">
        <div className="est-top-header">
          <div>
            <span className="est-badge-vivo">En vivo según ventas</span>
            <h2 className="est-top-titulo">Top 3 más vendidos</h2>
          </div>
          <p className="est-top-ayuda">
            Se actualiza y reordena solo con cada compra nueva
          </p>
        </div>

        {top3.length === 0 ? (
          <p className="est-vacio">
            Todavía no hay ventas con detalles para calcular el ranking.
          </p>
        ) : (
          <div className="est-podio-layout">
            {primero && (
              <article className="est-podio-estrella">
                <div className="est-estrella-top">
                  <span className="est-medalla-oro">#1 Más vendido</span>
                  <span className="est-estrella-unidades">
                    {primero.unidades}{" "}
                    {primero.unidades === 1 ? "unidad" : "unidades"}
                  </span>
                </div>

                <div className="est-estrella-cuerpo">
                  {primero.imagen && (
                    <img
                      src={primero.imagen}
                      alt={primero.nombre}
                      className="est-estrella-img"
                    />
                  )}
                  <div className="est-estrella-info">
                    <h3 className="est-estrella-nombre">{primero.nombre}</h3>
                    <p className="est-estrella-recaudo">
                      Recaudado por este alfajor:{" "}
                      <strong>{formatearMoneda(primero.recaudado)}</strong>
                    </p>
                  </div>
                </div>
              </article>
            )}

            {restoTop.length > 0 && (
              <div className="est-podio-secundarios">
                {restoTop.map((alfajor, index) => {
                  const puesto = index + 2;
                  return (
                    <article key={alfajor.id} className="est-podio-item">
                      <div className="est-item-encabezado">
                        <span className="est-puesto-pill">#{puesto}</span>
                        <span className="est-item-unidades">
                          {alfajor.unidades}{" "}
                          {alfajor.unidades === 1 ? "ud." : "uds."}
                        </span>
                      </div>
                      <h4 className="est-item-nombre">{alfajor.nombre}</h4>
                      <p className="est-item-recaudo">
                        {formatearMoneda(alfajor.recaudado)}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default EstadisticasAdmin;