import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "../../lib/supabase";
import { useLanguage } from "../../context/LanguageContext";
import type { Paciente } from "../../types/Paciente";
import type { Tratamiento } from "../../types/Tratamiento";

type ResumenProps = {
  seccionCargosAdicionales?: ReactNode;
  ingresos: number;

  cobrado: number;
  cobradoMXN: number;
  cobradoUSD: number;

  pendiente: number;
  gananciaNeta: number;
  gananciaNetaUSD: number;

  totalGastos: number;
  totalGastosUSD: number;


  totalBaseClinicaMXN: number;
  totalBaseClinicaUSD: number;

  totalComisionesDoctorMXN: number;
  totalComisionesDoctorUSD: number;

  cajaMXN: number;
  cajaUSD: number;

  totalTarjeta: number;
  totalComisionBanco: number;

  totalTransferencia: number;
  totalTransferenciaUSD: number;

  pacientes: Paciente[];

  tratamientosFiltrados: Tratamiento[];
};

export default function Resumen({
  seccionCargosAdicionales,
  ingresos,

  cobrado,
  cobradoMXN,
  cobradoUSD,

  pendiente,
  gananciaNeta,
  gananciaNetaUSD,

  totalGastos,
  totalGastosUSD,

  totalBaseClinicaMXN,
  totalBaseClinicaUSD,

  totalComisionesDoctorMXN,
  totalComisionesDoctorUSD,

  cajaMXN,
  cajaUSD,

  totalTarjeta,
  totalComisionBanco,

  totalTransferencia,
  totalTransferenciaUSD,

  pacientes,

  tratamientosFiltrados,
}: ResumenProps) {

  const { language } = useLanguage();
  const es = language === "es";

  const [monedaPrincipal, setMonedaPrincipal] = useState<"MXN" | "USD">("MXN");
  const [monedaSecundariaActiva, setMonedaSecundariaActiva] = useState(true);
  const [modalLaboratorioAbierto, setModalLaboratorioAbierto] = useState(false);

  const mostrarMXN =
    monedaPrincipal === "MXN" || monedaSecundariaActiva;

  const mostrarUSD =
    monedaPrincipal === "USD" || monedaSecundariaActiva;

  useEffect(() => {
    async function cargarConfiguracionMoneda() {
      const { data, error } = await supabase
        .from("configuracion_finanzas")
        .select("clave, valor")
        .in("clave", [
          "moneda_principal",
          "moneda_secundaria_activa",
        ]);

      if (error) {
        console.error("Error cargando configuración de moneda:", error);
        return;
      }

      const valores = Object.fromEntries(
        (data ?? []).map((fila) => [
          fila.clave,
          String(fila.valor ?? ""),
        ])
      );

      setMonedaPrincipal(
        valores.moneda_principal === "USD" ? "USD" : "MXN"
      );
      setMonedaSecundariaActiva(
        valores.moneda_secundaria_activa !== "false"
      );
    }

    cargarConfiguracionMoneda();
  }, []);

  const formatoMoneda = (
    valor: number
  ) =>
    Number(
      valor || 0
    ).toLocaleString(
      es ? "es-MX" : "en-US",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );

  // Costos de laboratorio registrados en los tratamientos del período.
  // Se mantienen separados por moneda y no afectan otros indicadores.
  const tratamientosConLaboratorio = tratamientosFiltrados.filter((item) => {
    const costo = Number(item.laboratorio ?? 0);
    return (
      Number.isFinite(costo) &&
      costo > 0 &&
      (item.moneda_laboratorio === "MXN" || item.moneda_laboratorio === "USD")
    );
  });

  const totalLaboratorioMXN = tratamientosConLaboratorio
    .filter((item) => item.moneda_laboratorio === "MXN")
    .reduce((total, item) => total + Number(item.laboratorio ?? 0), 0);

  const totalLaboratorioUSD = tratamientosConLaboratorio
    .filter((item) => item.moneda_laboratorio === "USD")
    .reduce((total, item) => total + Number(item.laboratorio ?? 0), 0);

  const tratamientosLaboratorioVisibles = tratamientosConLaboratorio.filter(
    (item) =>
      (item.moneda_laboratorio === "MXN" && mostrarMXN) ||
      (item.moneda_laboratorio === "USD" && mostrarUSD)
  );

  return (
    <>

      {/* CORTE DE CAJA */}

      <section
        className="
          mb-8
        "
      >

        <div
          className="
            mb-4
          "
        >

          <p
            className="
              text-[11px]
              font-bold
              uppercase
              tracking-[0.14em]
              mint-text-muted
              mb-1
            "
          >
            {es ? "Liquidez" : "Liquidity"}
          </p>

          <h2
            className="
              text-xl
              font-bold
              mint-text-primary
            "
          >
            {es ? "Corte de caja" : "Cash position"}
          </h2>

        </div>

        <div
          className="
            mint-card
            overflow-hidden
          "
        >

          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-2
              xl:grid-cols-4
            "
          >

            {mostrarMXN && (
              <>
            {/* CAJA MXN */}

            <div
              className="
                p-5
                border-b
                md:border-r
                xl:border-b-0
                border-[var(--mint-border)]
              "
            >

              <p
                className="
                  text-xs
                  mint-text-secondary
                  mb-2
                "
              >
                {es ? "Caja MXN" : "MXN cash"}
              </p>

              <p
                className="
                  text-2xl
                  font-bold
                  text-[var(--mint-success)]
                "
              >
                ${formatoMoneda(
                  cajaMXN
                )}
              </p>

              <span
                className="
                  inline-flex
                  mt-3
                  px-2
                  py-1
                  rounded-md
                  bg-[var(--mint-success-bg)]
                  text-[var(--mint-success)]
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-wide
                "
              >
                {es ? "Efectivo MXN" : "MXN CASH"}
              </span>

            </div>

              </>
            )}

            {mostrarUSD && (
              <>
            {/* CAJA USD */}

            <div
              className="
                p-5
                border-b
                xl:border-b-0
                xl:border-r
                border-[var(--mint-border)]
              "
            >

              <p
                className="
                  text-xs
                  mint-text-secondary
                  mb-2
                "
              >
                {es ? "Caja USD" : "USD cash"}
              </p>

              <p
                className="
                  text-2xl
                  font-bold
                  text-[var(--mint-info)]
                "
              >
                ${formatoMoneda(
                  cajaUSD
                )}
              </p>

              <span
                className="
                  inline-flex
                  mt-3
                  px-2
                  py-1
                  rounded-md
                  bg-[var(--mint-info-bg)]
                  text-[var(--mint-info)]
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-wide
                "
              >
                {es ? "Efectivo USD" : "USD CASH"}
              </span>

            </div>

              </>
            )}

            {mostrarMXN && (
              <>
            {/* TARJETAS */}

            <div
              className="
                p-5
                border-b
                md:border-b-0
                md:border-r
                border-[var(--mint-border)]
              "
            >

              <p
                className="
                  text-xs
                  mint-text-secondary
                  mb-2
                "
              >
                {es ? "Tarjetas" : "Cards"}
              </p>

              <p
                className="
                  text-2xl
                  font-bold
                  mint-text-primary
                "
              >
                ${formatoMoneda(
                  totalTarjeta
                )}
              </p>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.08em]
                  font-bold
                  mint-text-muted
                  mt-1
                "
              >
                {es ? "MXN neto" : "NET MXN"}
              </p>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-2
                "
              >
                {es ? "Depósito después de comisión" : "Deposit after bank fee"}
              </p>

            </div>

              </>
            )}

            {/* TRANSFERENCIAS */}

            <div
              className="
                p-5
              "
            >

              <p
                className="
                  text-xs
                  mint-text-secondary
                  mb-3
                "
              >
                {es ? "Transferencias" : "Transfers"}
              </p>

              <div
                className="
                  flex
                  items-end
                  gap-4
                  flex-wrap
                "
              >

  {mostrarMXN && (
              <div>

                  <p
                    className="
                      text-2xl
                      font-bold
                      mint-text-primary
                    "
                  >
                    ${formatoMoneda(
                      totalTransferencia
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    MXN
                  </p>

                </div>
              )}

  {mostrarUSD && (
              <div
                  className="
                    border-l
                    border-[var(--mint-border)]
                    pl-4
                  "
                >

                  <p
                    className="
                      text-lg
                      font-bold
                      text-[var(--mint-info)]
                    "
                  >
                    ${formatoMoneda(
                      totalTransferenciaUSD
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    USD
                  </p>

                </div>
              )}

              </div>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-2
                "
              >
                {es ? "Transferencias recibidas" : "Transfers received"}
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* INDICADORES PRINCIPALES */}

      <section
        className="
          mb-8
        "
      >

        <div
          className="
            flex
            items-end
            justify-between
            gap-4
            mb-4
          "
        >

          <div>

            <p
              className="
                text-[11px]
                font-bold
                uppercase
                tracking-[0.14em]
                mint-text-muted
                mb-1
              "
            >
              {es ? "Rendimiento" : "Performance"}
            </p>

            <h2
              className="
                text-xl
                font-bold
                mint-text-primary
              "
            >
              {es ? "Panorama financiero" : "Financial overview"}
            </h2>

          </div>

          <p
            className="
              hidden
              md:block
              text-xs
              mint-text-muted
            "
          >
            {es ? "Resultados del período seleccionado" : "Results for the selected period"}
          </p>

        </div>

        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-4
            gap-4
          "
        >

          {mostrarMXN && (
            <>
          {/* INGRESOS */}

          <div
            className="
              mint-card
              relative
              overflow-hidden
              p-5
              min-h-[170px]
              flex
              flex-col
              justify-between
            "
          >

            <div
              className="
                absolute
                top-0
                left-0
                right-0
                h-[3px]
                bg-[var(--mint-primary)]
              "
            />

            <div
              className="
                flex
                items-start
                justify-between
                gap-3
              "
            >

              <div>

                <p
                  className="
                    text-xs
                    font-semibold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                  "
                >
                  {es ? "Producción" : "Production"}
                </p>

                <p
                  className="
                    text-xs
                    mint-text-secondary
                    mt-1
                  "
                >
                  {es ? "Valor de tratamientos generados" : "Value of treatments generated"}
                </p>

              </div>

              <div
                className="
                  w-9
                  h-9
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  bg-[var(--mint-primary-soft)]
                  text-[var(--mint-primary)]
                  font-bold
                  text-sm
                "
              >
                $
              </div>

            </div>

            <div
              className="
                mt-5
              "
            >

              <p
                className="
                  text-3xl
                  font-bold
                  tracking-tight
                  mint-text-primary
                "
              >
                ${formatoMoneda(
                  ingresos
                )}
              </p>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-1
                  font-semibold
                "
              >
                MXN
              </p>

            </div>

          </div>

            </>
          )}

          {/* COBRADO */}

          <div
            className="
              mint-card
              relative
              overflow-hidden
              p-5
              min-h-[170px]
              flex
              flex-col
              justify-between
            "
          >

            <div
              className="
                absolute
                top-0
                left-0
                right-0
                h-[3px]
                bg-[var(--mint-success)]
              "
            />

            <div
              className="
                flex
                items-start
                justify-between
                gap-3
              "
            >

              <div>

                <p
                  className="
                    text-xs
                    font-semibold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                  "
                >
                  {es ? "Cobrado" : "Collected"}
                </p>

                <p
                  className="
                    text-xs
                    mint-text-secondary
                    mt-1
                  "
                >
                  {es ? "Pagos realmente recibidos" : "Payments actually received"}
                </p>

              </div>

              <div
                className="
                  w-9
                  h-9
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  bg-[var(--mint-success-bg)]
                  text-[var(--mint-success)]
                  font-bold
                  text-sm
                "
              >
                ✓
              </div>

            </div>

            <div
              className="
                mt-5
                grid
                grid-cols-2
                gap-3
              "
            >

{mostrarMXN && (
              <div>

                <p
                  className="
                    text-xl
                    font-bold
                    tracking-tight
                    text-[var(--mint-success)]
                  "
                >
                  ${formatoMoneda(
                    cobradoMXN
                  )}
                </p>

                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                    mt-1
                  "
                >
                  MXN
                </p>

              </div>
              )}

{mostrarUSD && (
              <div
                className="
                  border-l
                  border-[var(--mint-border)]
                  pl-3
                "
              >

                <p
                  className="
                    text-xl
                    font-bold
                    tracking-tight
                    text-[var(--mint-info)]
                  "
                >
                  ${formatoMoneda(
                    cobradoUSD
                  )}
                </p>

                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                    mt-1
                  "
                >
                  USD
                </p>

              </div>
              )}

            </div>

          </div>

          {mostrarMXN && (
            <>
          {/* PENDIENTE */}

          <div
            className="
              mint-card
              relative
              overflow-hidden
              p-5
              min-h-[170px]
              flex
              flex-col
              justify-between
            "
          >

            <div
              className="
                absolute
                top-0
                left-0
                right-0
                h-[3px]
                bg-[var(--mint-danger)]
              "
            />

            <div
              className="
                flex
                items-start
                justify-between
                gap-3
              "
            >

              <div>

                <p
                  className="
                    text-xs
                    font-semibold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                  "
                >
                  {es ? "Pendiente" : "Outstanding"}
                </p>

                <p
                  className="
                    text-xs
                    mint-text-secondary
                    mt-1
                  "
                >
                  {es ? "Saldo por cobrar" : "Balance to collect"}
                </p>

              </div>

              <div
                className="
                  w-9
                  h-9
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  bg-[var(--mint-danger-bg)]
                  text-[var(--mint-danger)]
                  font-bold
                  text-sm
                "
              >
                !
              </div>

            </div>

            <div
              className="
                mt-5
              "
            >

              <p
                className="
                  text-3xl
                  font-bold
                  tracking-tight
                  text-[var(--mint-danger)]
                "
              >
                ${formatoMoneda(
                  pendiente
                )}
              </p>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-1
                  font-semibold
                "
              >
                MXN
              </p>

            </div>

          </div>

            </>
          )}

          {/* GANANCIA NETA */}

          <div
            className="
              mint-card
              relative
              overflow-hidden
              p-5
              min-h-[170px]
              flex
              flex-col
              justify-between
            "
          >

            <div
              className="
                absolute
                top-0
                left-0
                right-0
                h-[3px]
                bg-[var(--mint-accent)]
              "
            />

            <div
              className="
                flex
                items-start
                justify-between
                gap-3
              "
            >

              <div>

                <p
                  className="
                    text-xs
                    font-semibold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                  "
                >
                  {es ? "Ganancia neta" : "Net profit"}
                </p>

                <p
                  className="
                    text-xs
                    mint-text-secondary
                    mt-1
                  "
                >
                  {es ? "Resultado estimado" : "Estimated result"}
                </p>

              </div>

              <div
                className="
                  w-9
                  h-9
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  bg-[var(--mint-bg-soft)]
                  mint-text-accent
                  font-bold
                  text-sm
                "
              >
                ↗
              </div>

            </div>

            <div
              className="
                mt-5
                grid
                grid-cols-2
                gap-3
              "
            >

{mostrarMXN && (
              <div>

                <p
                  className="
                    text-xl
                    font-bold
                    tracking-tight
                    mint-text-primary
                  "
                >
                  ${formatoMoneda(
                    gananciaNeta
                  )}
                </p>

                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                    mt-1
                  "
                >
                  MXN
                </p>

              </div>
              )}

{mostrarUSD && (
              <div
                className="
                  border-l
                  border-[var(--mint-border)]
                  pl-3
                "
              >

                <p
                  className="
                    text-xl
                    font-bold
                    tracking-tight
                    text-[var(--mint-info)]
                  "
                >
                  ${formatoMoneda(
                    gananciaNetaUSD
                  )}
                </p>

                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.08em]
                    mint-text-muted
                    mt-1
                  "
                >
                  USD
                </p>

              </div>
              )}

            </div>

          </div>

        </div>

      </section>

            {/* INDICADORES OPERATIVOS */}

      <section
        className="
          mb-8
        "
      >

        <div
          className="
            mb-4
          "
        >

          <p
            className="
              text-[11px]
              font-bold
              uppercase
              tracking-[0.14em]
              mint-text-muted
              mb-1
            "
          >
            {es ? "Operación" : "Operations"}
          </p>

          <h2
            className="
              text-xl
              font-bold
              mint-text-primary
            "
          >
            {es ? "Indicadores operativos" : "Operational indicators"}
          </h2>

        </div>

        <div
          className="
            mint-card
            overflow-hidden
          "
        >

          <div
            className={`
              grid
              grid-cols-1
              sm:grid-cols-2
              ${mostrarMXN ? "xl:grid-cols-4" : "xl:grid-cols-3"}
            `}
          >

            {mostrarMXN && (
              <>
            {/* COMISIONES BANCARIAS */}

            <div
              className="
                p-5
                border-b
                sm:border-r
                xl:border-b-0
                border-[var(--mint-border)]
              "
            >

              <p
                className="
                  text-xs
                  font-semibold
                  mint-text-secondary
                  mb-2
                "
              >
                {es ? "Comisiones bancarias" : "Bank fees"}
              </p>

              <p
                className="
                  text-2xl
                  font-bold
                  text-[var(--mint-warning)]
                "
              >
                ${formatoMoneda(
                  totalComisionBanco
                )}
              </p>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.08em]
                  font-bold
                  mint-text-muted
                  mt-1
                "
              >
                MXN
              </p>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-2
                "
              >
                {es ? "Comisiones por pagos con tarjeta" : "Fees from card payments"}
              </p>

            </div>

              </>
            )}

            {/* GASTOS */}

            <div
              className="
                p-5
                border-b
                xl:border-b-0
                xl:border-r
                border-[var(--mint-border)]
              "
            >

              <p
                className="
                  text-xs
                  font-semibold
                  mint-text-secondary
                  mb-3
                "
              >
                {es ? "Gastos" : "Expenses"}
              </p>

              <div
                className="
                  flex
                  items-end
                  gap-4
                  flex-wrap
                "
              >

  {mostrarMXN && (
              <div>

                  <p
                    className="
                      text-2xl
                      font-bold
                      text-[var(--mint-danger)]
                    "
                  >
                    ${formatoMoneda(
                      totalGastos
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    MXN
                  </p>

                </div>
              )}

  {mostrarUSD && (
              <div
                  className="
                    border-l
                    border-[var(--mint-border)]
                    pl-4
                  "
                >

                  <p
                    className="
                      text-lg
                      font-bold
                      text-[var(--mint-info)]
                    "
                  >
                    ${formatoMoneda(
                      totalGastosUSD
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    USD
                  </p>

                </div>
              )}

              </div>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-2
                "
              >
                {es ? "Egresos registrados" : "Recorded expenses"}
              </p>

            </div>

            {/* BASE CLÍNICA */}

            <div
              className="
                p-5
                border-b
                sm:border-b-0
                sm:border-r
                border-[var(--mint-border)]
              "
            >

              <p
                className="
                  text-xs
                  font-semibold
                  mint-text-secondary
                  mb-3
                "
              >
                {es ? "Base clínica" : "Clinic base"}
              </p>

              <div
                className="
                  flex
                  items-end
                  gap-4
                  flex-wrap
                "
              >

  {mostrarMXN && (
              <div>

                  <p
                    className="
                      text-2xl
                      font-bold
                      text-[var(--mint-info)]
                    "
                  >
                    ${formatoMoneda(
                      totalBaseClinicaMXN
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    MXN
                  </p>

                </div>
              )}

  {mostrarUSD && (
              <div
                  className="
                    border-l
                    border-[var(--mint-border)]
                    pl-4
                  "
                >

                  <p
                    className="
                      text-lg
                      font-bold
                      text-[var(--mint-accent)]
                    "
                  >
                    ${formatoMoneda(
                      totalBaseClinicaUSD
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    USD
                  </p>

                </div>
              )}

              </div>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-2
                "
              >
                {es ? "Después de costos clínicos" : "After clinical costs"}
              </p>

            </div>

            {/* COMISIONES */}

            <div
              className="
                p-5
              "
            >

              <p
                className="
                  text-xs
                  font-semibold
                  mint-text-secondary
                  mb-3
                "
              >
                {es ? "Comisiones doctores" : "Doctor commissions"}
              </p>

              <div
                className="
                  flex
                  items-end
                  gap-4
                  flex-wrap
                "
              >

  {mostrarMXN && (
              <div>

                  <p
                    className="
                      text-2xl
                      font-bold
                      text-[var(--mint-warning)]
                    "
                  >
                    ${formatoMoneda(
                      totalComisionesDoctorMXN
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    MXN
                  </p>

                </div>
              )}

  {mostrarUSD && (
              <div
                  className="
                    border-l
                    border-[var(--mint-border)]
                    pl-4
                  "
                >

                  <p
                    className="
                      text-lg
                      font-bold
                      text-[var(--mint-info)]
                    "
                  >
                    ${formatoMoneda(
                      totalComisionesDoctorUSD
                    )}
                  </p>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.08em]
                      font-bold
                      mint-text-muted
                      mt-1
                    "
                  >
                    USD
                  </p>

                </div>
              )}

              </div>

              <p
                className="
                  text-[11px]
                  mint-text-muted
                  mt-2
                "
              >
                {es ? "Comisiones generadas por cobros recibidos" : "Commissions earned from payments received"}
              </p>

            </div>

          </div>

        </div>

        {/* COSTOS DE LABORATORIO */}
        <div
          className="
            mint-card
            relative
            mt-4
            overflow-hidden
          "
        >
          <div
            className="
              absolute
              top-0
              left-0
              right-0
              h-[3px]
              bg-[var(--mint-info)]
            "
          />

          <div
            className="
              border-b
              border-[var(--mint-border)]
              px-5
              py-4
            "
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-base font-bold mint-text-primary">
                  {es ? "Costos de laboratorio" : "Laboratory costs"}
                </h3>
                <p className="mt-1 text-xs mint-text-muted">
                  {es
                    ? "Total de costos registrados en el período seleccionado."
                    : "Total costs recorded for the selected period."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalLaboratorioAbierto(true)}
                disabled={tratamientosLaboratorioVisibles.length === 0}
                aria-label={es
                  ? `Ver detalle de ${tratamientosLaboratorioVisibles.length} registros de laboratorio`
                  : `View details for ${tratamientosLaboratorioVisibles.length} laboratory records`}
                className="group inline-flex min-h-[46px] shrink-0 items-center justify-center gap-3 rounded-xl border border-[var(--mint-primary)] bg-[var(--mint-primary)] px-5 py-2.5 text-sm font-bold text-white shadow-[var(--mint-shadow-md)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--mint-accent)] hover:bg-[var(--mint-accent)] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mint-info)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-[18px] w-[18px] shrink-0"
                >
                  <path d="M8 6.75h12M8 12h12M8 17.25h12M4.25 6.75h.01M4.25 12h.01M4.25 17.25h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <span>{es ? "Consultar detalle" : "View breakdown"}</span>
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/15 px-2 text-xs font-extrabold ring-1 ring-inset ring-white/20">
                  {tratamientosLaboratorioVisibles.length}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {mostrarMXN && (
                <div className="rounded-xl border border-[var(--mint-border)] bg-[var(--mint-bg-soft)] p-4">
                  <p className="text-xs font-semibold mint-text-secondary">
                    {es ? "Total laboratorio MXN" : "Total laboratory MXN"}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[var(--mint-info)]">
                    ${formatoMoneda(totalLaboratorioMXN)}
                  </p>
                </div>
              )}

              {mostrarUSD && (
                <div className="rounded-xl border border-[var(--mint-border)] bg-[var(--mint-bg-soft)] p-4">
                  <p className="text-xs font-semibold mint-text-secondary">
                    {es ? "Total laboratorio USD" : "Total laboratory USD"}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[var(--mint-info)]">
                    ${formatoMoneda(totalLaboratorioUSD)}
                  </p>
                </div>
              )}
            </div>

            {tratamientosLaboratorioVisibles.length === 0 && (
              <p className="rounded-xl border border-dashed border-[var(--mint-border)] px-4 py-5 text-center text-sm mint-text-muted">
                {es
                  ? "No hay costos de laboratorio registrados en este período."
                  : "No laboratory costs are recorded for this period."}
              </p>
            )}
          </div>
        </div>

        {modalLaboratorioAbierto && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setModalLaboratorioAbierto(false);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-laboratorio-titulo"
              className="mint-card flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden shadow-2xl"
            >
              <header className="flex items-center justify-between border-b border-[var(--mint-border)] px-5 py-4">
                <div>
                  <h3 id="modal-laboratorio-titulo" className="text-lg font-bold mint-text-primary">
                    {es ? "Detalle de costos de laboratorio" : "Laboratory cost details"}
                  </h3>
                  <p className="mt-1 text-xs mint-text-muted">
                    {es
                      ? `${tratamientosLaboratorioVisibles.length} registros del período seleccionado`
                      : `${tratamientosLaboratorioVisibles.length} records for the selected period`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalLaboratorioAbierto(false)}
                  aria-label={es ? "Cerrar" : "Close"}
                  className="rounded-lg px-3 py-2 text-2xl leading-none mint-text-secondary transition hover:bg-[var(--mint-bg-soft)]"
                >
                  ×
                </button>
              </header>

              <div className="overflow-y-auto p-5">
                {tratamientosLaboratorioVisibles.length > 0 ? (
                  <div className="divide-y divide-[var(--mint-border)]">
                    {tratamientosLaboratorioVisibles.map((item) => {
                      const paciente = pacientes.find((p) => p.id === item.paciente_id);
                      const moneda = item.moneda_laboratorio as "MXN" | "USD";
                      // La cantidad ya se registra en el tratamiento; se muestra sin alterar el costo.
                      const cantidadRegistrada = (
                        item as Tratamiento & { cantidad?: number }
                      ).cantidad;
                      const cantidad = Number(cantidadRegistrada);

                      return (
                        <div
                          key={`laboratorio-modal-${item.id}`}
                          className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold mint-text-primary">
                              {paciente?.nombre || (es ? "Paciente sin nombre" : "Unnamed patient")}
                            </p>
                            <p className="mt-0.5 text-xs mint-text-secondary">{item.tratamiento}</p>
                            <p className="mt-0.5 text-[11px] mint-text-muted">{item.fecha}</p>
                          </div>
                          <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <div className="rounded-lg border border-[var(--mint-border)] bg-[var(--mint-bg-soft)] px-3 py-2 text-center">
                              <p className="text-[10px] font-semibold uppercase tracking-wide mint-text-muted">
                                {es ? "Cantidad" : "Quantity"}
                              </p>
                              <p className="text-sm font-bold mint-text-primary">
                                {cantidadRegistrada != null && Number.isFinite(cantidad) && cantidad > 0
                                  ? cantidad
                                  : "—"}
                              </p>
                            </div>
                            <p className="shrink-0 text-base font-bold text-[var(--mint-info)] sm:text-right">
                              ${formatoMoneda(Number(item.laboratorio ?? 0))} {moneda}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm mint-text-muted">
                    {es ? "No hay registros para mostrar." : "There are no records to display."}
                  </p>
                )}
              </div>

              <footer className="flex justify-end border-t border-[var(--mint-border)] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setModalLaboratorioAbierto(false)}
                  className="rounded-lg bg-[var(--mint-info)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {es ? "Cerrar" : "Close"}
                </button>
              </footer>
            </section>
          </div>
        )}

      </section>


      {seccionCargosAdicionales}

            {mostrarMXN && (
        <>
      {/* MOVIMIENTOS */}

      <section>

        <div
          className="
            mint-card
            overflow-hidden
          "
        >

          <div
            className="
              px-6
              py-5
              border-b
              border-[var(--mint-border)]
              flex
              items-center
              justify-between
              gap-4
            "
          >

            <div>

              <p
                className="
                  text-[11px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  mint-text-muted
                  mb-1
                "
              >
                {es ? "Actividad" : "Activity"}
              </p>

              <h2
                className="
                  text-xl
                  font-bold
                  mint-text-primary
                "
              >
                {es ? "Tratamientos del período" : "Treatments for the period"}
              </h2>

            </div>

            <div
              className="
                hidden
                md:flex
                items-center
                px-3
                py-1.5
                rounded-lg
                bg-[var(--mint-bg-soft)]
                border
                border-[var(--mint-border)]
                text-xs
                font-medium
                mint-text-secondary
              "
            >
              {
                tratamientosFiltrados
                  .length
              }{" "}
              {es ? "registros" : "records"}
            </div>

          </div>

          <div
            className="
              overflow-x-auto
            "
          >

            <table
              className="
                mint-table
                w-full
                text-sm
              "
            >

              <thead
                className="
                  mint-table-head
                "
              >

                <tr>

                  <th
                    className="
                      px-5
                      py-3
                      text-left
                    "
                  >
                    {es ? "Fecha" : "Date"}
                  </th>

                  <th
                    className="
                      px-5
                      py-3
                      text-left
                    "
                  >
                    {es ? "Paciente" : "Patient"}
                  </th>

                  <th
                    className="
                      px-5
                      py-3
                      text-left
                    "
                  >
                    {es ? "Tratamiento" : "Treatment"}
                  </th>

                  <th
                    className="
                      px-5
                      py-3
                      text-right
                    "
                  >
                    Total
                  </th>

                  <th
                    className="
                      px-5
                      py-3
                      text-right
                    "
                  >
                    {es ? "Pagado" : "Paid"}
                  </th>

                  <th
                    className="
                      px-5
                      py-3
                      text-right
                    "
                  >
                    {es ? "Pendiente" : "Outstanding"}
                  </th>

                </tr>

              </thead>

              <tbody>

                {
                  tratamientosFiltrados.map(
                    (item) => {

                      const paciente =
                        pacientes.find(
                          (p) =>
                            p.id ===
                            item.paciente_id
                        );

                      return (

                        <tr
                          key={item.id}
                          className="
                            mint-table-row
                          "
                        >

                          <td
                            className="
                              px-5
                              py-4
                              whitespace-nowrap
                              mint-text-secondary
                            "
                          >
                            {item.fecha}
                          </td>

                          <td
                            className="
                              px-5
                              py-4
                              font-semibold
                              mint-text-primary
                            "
                          >
                            {
                              paciente?.nombre ||
                              "-"
                            }
                          </td>

                          <td
                            className="
                              px-5
                              py-4
                              mint-text-secondary
                            "
                          >
                            {
                              item.tratamiento
                            }
                          </td>

                          <td
                            className="
                              px-5
                              py-4
                              text-right
                              font-medium
                              mint-text-primary
                            "
                          >
                            $
                            {
                              formatoMoneda(
                                Number(
                                  item.total ||
                                  0
                                )
                              )
                            }
                          </td>

                          <td
                            className="
                              px-5
                              py-4
                              text-right
                              text-[var(--mint-success)]
                              font-semibold
                            "
                          >
                            $
                            {
                              formatoMoneda(
                                Number(
                                  item.pago ||
                                  0
                                )
                              )
                            }
                          </td>

                          <td
                            className="
                              px-5
                              py-4
                              text-right
                              text-[var(--mint-danger)]
                              font-semibold
                            "
                          >
                            $
                            {
                              formatoMoneda(
                                Number(
                                  item.resta ||
                                  0
                                )
                              )
                            }
                          </td>

                        </tr>

                      );

                    }
                  )
                }

                <tr
                  className="
                    bg-[var(--mint-bg-soft)]
                    font-bold
                    border-t-2
                    border-[var(--mint-border-strong)]
                    mint-text-primary
                  "
                >

                  <td
                    className="
                      px-5
                      py-4
                    "
                    colSpan={3}
                  >
                    {es ? "TOTAL TRATAMIENTOS" : "TOTAL TREATMENTS"}
                  </td>

                  <td
                    className="
                      px-5
                      py-4
                      text-right
                    "
                  >
                    $
                    {
                      formatoMoneda(
                        ingresos
                      )
                    }
                  </td>

                  <td
                    className="
                      px-5
                      py-4
                      text-right
                      text-[var(--mint-success)]
                    "
                  >
                    $
                    {
                      formatoMoneda(
                        cobrado
                      )
                    }
                  </td>

                  <td
                    className="
                      px-5
                      py-4
                      text-right
                      text-[var(--mint-danger)]
                    "
                  >
                    $
                    {
                      formatoMoneda(
                        pendiente
                      )
                    }
                  </td>

                </tr>

              </tbody>

            </table>

          </div>

        </div>

      </section>
        </>
      )}

    </>
  );

}

