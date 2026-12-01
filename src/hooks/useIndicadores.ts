import type { LiquidacionEspecialistaFinanzas } from "../services/finanzas.service";

import { calcularComisionNeta } from "../lib/comisionNeta";

import type {
  Doctor,
} from "../types/Doctor";

import type {
  Gasto,
} from "../types/Gasto";

import type {
  Tratamiento,
} from "../types/Tratamiento";

type PagoIndicador = {

  id?: number;

  fecha?: string;

  paciente_id?: number;

  tratamiento_id?: number;

  metodo_pago?: string;

  moneda?: string;

  monto_original?: number;

  monto_mxn?: number;

  monto_aplicado_moneda_tratamiento?: number | null;

  es_cargo_adicional?: boolean | null;
  cargo_adicional_id?: number | null;
  tipo_cambio?: number | null;

  comision_banco?: number;
  comision_banco_recuperacion?: number | null;
  laboratorio_recuperado?: number | null;
  especialista_recuperado?: number | null;
  base_comision_doctor?: number | null;

  neto_recibido?: number;

  comision_doctor_pagada?: boolean;

  comision_doctor_metodo_pago?: string | null;

  comision_doctor_pago_moneda?: string | null;

  comision_doctor_pago_monto?: number;

  comision_doctor_porcentaje?: number | null;
  comision_doctor_moneda_original?: string | null;
  comision_doctor_monto_original?: number | null;

};

export type IndicadoresProps = {

  tratamientos: Tratamiento[];

  tratamientosFiltrados: Tratamiento[];

  gastosFiltrados: Gasto[];

  doctores: Doctor[];

  pagosFiltrados?: PagoIndicador[];
  pagosComisionesDelPeriodo?: PagoIndicador[];
  pagosEspecialistasDelPeriodo?: Tratamiento[];
  liquidacionesEspecialistasDelPeriodo?: LiquidacionEspecialistaFinanzas[];

};

export default function useIndicadores({

  tratamientos,

  tratamientosFiltrados,

  gastosFiltrados,

  doctores,

  pagosFiltrados = [],
  pagosComisionesDelPeriodo = pagosFiltrados,
  pagosEspecialistasDelPeriodo = tratamientosFiltrados,
  liquidacionesEspecialistasDelPeriodo = [],

}: IndicadoresProps) {

  /*
  |--------------------------------------------------------------------------
  | TRATAMIENTOS
  |--------------------------------------------------------------------------
  |
  | El tratamiento conserva su valor administrativo en MXN.
  | La moneda en la que el paciente paga pertenece exclusivamente
  | a cada registro de la tabla pagos.
  |
  */

  // Los archivados conservan su historial, pero no generan producción ni saldo pendiente.
  const tratamientosActivos = tratamientosFiltrados.filter(
    (item) => (item as Tratamiento & { archivado?: boolean | null }).archivado !== true
  );

  const ingresos =
    tratamientosActivos.reduce(
      (
        total,
        item
      ) =>
        total +
        Number(
          item.total || 0
        ),
      0
    );

  const cobrado =
    tratamientosActivos.reduce(
      (
        total,
        item
      ) =>
        total +
        Number(
          item.pago || 0
        ),
      0
    );

  const pendiente =
    ingresos -
    cobrado;

  /*
  |--------------------------------------------------------------------------
  | COBROS REALES
  |--------------------------------------------------------------------------
  |
  | Estos valores salen de transacciones individuales.
  |
  | No convertimos USD a MXN para fingir que son la misma moneda.
  | Cada moneda conserva su monto original.
  |
  */

  const cobradoMXN =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.moneda === "MXN"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  const cobradoUSD =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.moneda === "USD"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  /*
  |--------------------------------------------------------------------------
  | COBROS SIN TARJETA
  |--------------------------------------------------------------------------
  |
  | Representan dinero recibido directamente en la moneda correspondiente.
  | La tarjeta se mantiene separada porque llega al banco en MXN
  | después de comisiones.
  |
  */

  const cobradoDirectoMXN =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.moneda === "MXN"
          &&
          pago.metodo_pago !==
            "Tarjeta"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  const cobradoDirectoUSD =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.moneda === "USD"
          &&
          pago.metodo_pago !==
            "Tarjeta"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  /*
  |--------------------------------------------------------------------------
  | TARJETAS
  |--------------------------------------------------------------------------
  |
  | Para tarjeta usamos neto_recibido porque eso representa
  | lo que realmente entra a la cuenta después de comisión bancaria.
  |
  */

  const totalTarjeta =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.metodo_pago ===
          "Tarjeta"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.neto_recibido || 0
          ),
        0
      );

  const totalComisionBanco =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.metodo_pago ===
          "Tarjeta"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.comision_banco || 0
          ),
        0
      );

  /*
  |--------------------------------------------------------------------------
  | TRANSFERENCIAS
  |--------------------------------------------------------------------------
  */

  const totalTransferenciaMXN =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.metodo_pago ===
            "Transferencia"
          &&
          pago.moneda ===
            "MXN"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  const totalTransferenciaUSD =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.metodo_pago ===
            "Transferencia"
          &&
          pago.moneda ===
            "USD"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  /*
  |--------------------------------------------------------------------------
  | COMPATIBILIDAD
  |--------------------------------------------------------------------------
  |
  | Conservamos totalTransferencia porque actualmente Finanzas
  | todavía espera esta propiedad.
  |
  */

  const totalTransferencia =
    totalTransferenciaMXN;

  /*
  |--------------------------------------------------------------------------
  | CAJA
  |--------------------------------------------------------------------------
  |
  | Caja representa el dinero físico disponible.
  |
  | Cobros en efectivo
  | -
  | Gastos pagados en efectivo
  |
  | MXN y USD permanecen separados.
  |
  */

  const gastosEfectivoMXN =
    gastosFiltrados
      .filter(
        (gasto) =>
          (
            !gasto.moneda ||
            gasto.moneda ===
              "MXN"
          )
          &&
          (
            !gasto.metodo_pago ||
            gasto.metodo_pago ===
              "Efectivo"
          )
      )
      .reduce(
        (
          total,
          gasto
        ) =>
          total +
          Number(
            gasto.monto || 0
          ),
        0
      );

  const gastosEfectivoUSD =
    gastosFiltrados
      .filter(
        (gasto) =>
          gasto.moneda ===
            "USD"
          &&
          (
            !gasto.metodo_pago ||
            gasto.metodo_pago ===
              "Efectivo"
          )
      )
      .reduce(
        (
          total,
          gasto
        ) =>
          total +
          Number(
            gasto.monto || 0
          ),
        0
      );

  const cobrosEfectivoMXN =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.moneda === "MXN"
          &&
          pago.metodo_pago ===
            "Efectivo"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  const cobrosEfectivoUSD =
    pagosFiltrados
      .filter(
        (pago) =>
          pago.moneda === "USD"
          &&
          pago.metodo_pago ===
            "Efectivo"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.monto_original || 0
          ),
        0
      );

  /*
  |--------------------------------------------------------------------------
  | PAGOS EN EFECTIVO A ESPECIALISTAS
  |--------------------------------------------------------------------------
  |
  | El costo del especialista ya afecta Base clínica.
  | Aquí únicamente descontamos de la caja física cuando
  | ese especialista YA fue pagado en Efectivo.
  |
  */

  const pagosEspecialistasEfectivoMXN =
    pagosEspecialistasDelPeriodo
      .filter(
        (tratamiento: any) =>
          tratamiento.especialista_pagado === true
          &&
          tratamiento.especialista_metodo_pago ===
            "Efectivo"
          &&
          (
            tratamiento.especialista_pago_moneda ===
              "MXN"
            ||
            (
              !tratamiento.especialista_pago_moneda
              &&
              (
                !tratamiento.moneda_especialista
                ||
                tratamiento.moneda_especialista ===
                  "MXN"
              )
            )
          )
      )
      .reduce(
        (
          total,
          tratamiento: any
        ) =>
          total +
          Number(
            tratamiento.especialista_pago_monto ??
            tratamiento.especialista ??
            0
          ),
        0
      ) +
    liquidacionesEspecialistasDelPeriodo
      .filter(
        (liquidacion) =>
          liquidacion.metodo_pago === "Efectivo" &&
          liquidacion.moneda === "MXN"
      )
      .reduce(
        (total, liquidacion) => total + liquidacion.monto,
        0
      );

  const pagosEspecialistasEfectivoUSD =
    pagosEspecialistasDelPeriodo
      .filter(
        (tratamiento: any) =>
          tratamiento.especialista_pagado === true
          &&
          tratamiento.especialista_metodo_pago ===
            "Efectivo"
          &&
          (
            tratamiento.especialista_pago_moneda ===
              "USD"
            ||
            (
              !tratamiento.especialista_pago_moneda
              &&
              tratamiento.moneda_especialista ===
                "USD"
            )
          )
      )
      .reduce(
        (
          total,
          tratamiento: any
        ) =>
          total +
          Number(
            tratamiento.especialista_pago_monto ??
            tratamiento.especialista ??
            0
          ),
        0
      ) +
    liquidacionesEspecialistasDelPeriodo
      .filter(
        (liquidacion) =>
          liquidacion.metodo_pago === "Efectivo" &&
          liquidacion.moneda === "USD"
      )
      .reduce(
        (total, liquidacion) => total + liquidacion.monto,
        0
      );

  /*
  |--------------------------------------------------------------------------
  | PAGOS POR TRANSFERENCIA A ESPECIALISTAS
  |--------------------------------------------------------------------------
  |
  | Una transferencia al especialista no sale de Caja física.
  | Sale del saldo bancario MXN.
  |
  | No convertimos monedas.
  | Transferencia a especialista se registra y descuenta en MXN.
  |
  */

  const pagosEspecialistasTransferenciaMXN =
    pagosEspecialistasDelPeriodo
      .filter(
        (tratamiento: any) =>
          tratamiento.especialista_pagado === true
          &&
          tratamiento.especialista_metodo_pago ===
            "Transferencia"
          &&
          (
            tratamiento.especialista_pago_moneda ===
              "MXN"
            ||
            !tratamiento.especialista_pago_moneda
          )
      )
      .reduce(
        (
          total,
          tratamiento: any
        ) =>
          total +
          Number(
            tratamiento.especialista_pago_monto ??
            tratamiento.especialista ??
            0
          ),
        0
      ) +
    liquidacionesEspecialistasDelPeriodo
      .filter(
        (liquidacion) =>
          liquidacion.metodo_pago === "Transferencia" &&
          liquidacion.moneda === "MXN"
      )
      .reduce(
        (total, liquidacion) => total + liquidacion.monto,
        0
      );

  /*
  |--------------------------------------------------------------------------
  | PAGOS REALES DE COMISIONES A DOCTORES
  |--------------------------------------------------------------------------
  |
  | La comisión devengada ya afecta la ganancia clínica por cobro.
  |
  | Aquí NO volvemos a descontarla de la ganancia.
  | Únicamente registramos de dónde salió físicamente el dinero:
  |
  | Efectivo MXN -> Caja MXN
  | Efectivo USD -> Caja USD
  | Transferencia -> Banco MXN
  |
  */

  const pagosComisionesDoctorEfectivoMXN =
    pagosComisionesDelPeriodo
      .filter(
        (pago) =>
          pago.comision_doctor_pagada ===
            true
          &&
          pago.comision_doctor_metodo_pago ===
            "Efectivo"
          &&
          pago.comision_doctor_pago_moneda ===
            "MXN"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.comision_doctor_pago_monto ||
            0
          ),
        0
      );

  const pagosComisionesDoctorEfectivoUSD =
    pagosComisionesDelPeriodo
      .filter(
        (pago) =>
          pago.comision_doctor_pagada ===
            true
          &&
          pago.comision_doctor_metodo_pago ===
            "Efectivo"
          &&
          pago.comision_doctor_pago_moneda ===
            "USD"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.comision_doctor_pago_monto ||
            0
          ),
        0
      );

  const pagosComisionesDoctorTransferenciaMXN =
    pagosComisionesDelPeriodo
      .filter(
        (pago) =>
          pago.comision_doctor_pagada ===
            true
          &&
          pago.comision_doctor_metodo_pago ===
            "Transferencia"
          &&
          pago.comision_doctor_pago_moneda ===
            "MXN"
      )
      .reduce(
        (
          total,
          pago
        ) =>
          total +
          Number(
            pago.comision_doctor_pago_monto ||
            0
          ),
        0
      );

  const cajaMXN =
    cobrosEfectivoMXN
    -
    gastosEfectivoMXN
    -
    pagosEspecialistasEfectivoMXN
    -
    pagosComisionesDoctorEfectivoMXN;

  const cajaUSD =
    cobrosEfectivoUSD
    -
    gastosEfectivoUSD
    -
    pagosEspecialistasEfectivoUSD
    -
    pagosComisionesDoctorEfectivoUSD;

  // Las transferencias recibidas en USD se depositan en MXN.
  const transferenciasUSDRecibidasMXN = pagosFiltrados
    .filter(pago => pago.metodo_pago === "Transferencia" && pago.moneda === "USD")
    .reduce((total, pago) => total + Number(pago.neto_recibido ?? pago.monto_mxn ?? 0), 0);

  const gastosBancariosMXN = gastosFiltrados
    .filter(gasto =>
      (!gasto.moneda || gasto.moneda === "MXN") &&
      (gasto.metodo_pago === "Tarjeta" || gasto.metodo_pago === "Transferencia")
    )
    .reduce((total, gasto) => total + Number(gasto.monto || 0), 0);

  // Movimiento neto del período, sin saldo inicial de la cuenta.
  const bancoMXN =
    totalTarjeta
    +
    totalTransferenciaMXN
    +
    transferenciasUSDRecibidasMXN
    -
    gastosBancariosMXN
    -
    pagosEspecialistasTransferenciaMXN
    -
    pagosComisionesDoctorTransferenciaMXN;

  /*
  |--------------------------------------------------------------------------
  | GASTOS
  |--------------------------------------------------------------------------
  |
  | MXN y USD permanecen completamente separados.
  | No hacemos conversiones automáticas entre monedas.
  |
  */

  const totalGastosMXN =
    gastosFiltrados
      .filter(
        (gasto) =>
          !gasto.moneda ||
          gasto.moneda ===
            "MXN"
      )
      .reduce(
        (
          total,
          gasto
        ) =>
          total +
          Number(
            gasto.monto || 0
          ),
        0
      );

  const totalGastosUSD =
    gastosFiltrados
      .filter(
        (gasto) =>
          gasto.moneda ===
            "USD"
      )
      .reduce(
        (
          total,
          gasto
        ) =>
          total +
          Number(
            gasto.monto || 0
          ),
        0
      );

  /*
  |--------------------------------------------------------------------------
  | COMPATIBILIDAD TOTAL GASTOS
  |--------------------------------------------------------------------------
  |
  | La lógica financiera histórica trabaja en MXN.
  | Por eso NO sumamos USD dentro de totalGastos.
  |
  */

  const totalGastos =
    totalGastosMXN;

  /*
  |--------------------------------------------------------------------------
  | COSTOS CLÍNICOS VINCULADOS A LOS COBROS DEL PERÍODO
  |--------------------------------------------------------------------------
  |
  | Reportes y Resumen trabajan con los pagos reales del período.
  | Para no perder los costos cuando el tratamiento fue creado en otra fecha,
  | localizamos el tratamiento en el historial completo.
  |
  | Los costos recuperados se reconocen por cobro según Supabase.
  | Se expresan en la moneda original del cobro, no del costo.
  | Los movimientos de caja y banco conservan su lógica independiente.
  |
  */

  function buscarTratamientoPago(
    pago: PagoIndicador
  ) {

    return tratamientos.find(
      (item) =>
        Number(item.id) ===
        Number(pago.tratamiento_id)
    );

  }

  /*
  |--------------------------------------------------------------------------
  | BASE CLÍNICA POR MONEDA
  |--------------------------------------------------------------------------
  */

  const baseClinicaCobro = (pago: PagoIndicador): number => {
    if (pago.es_cargo_adicional === true) {
      const tc = pago.moneda === "USD" ? Number(pago.tipo_cambio) : 1;
      const bruto = Number(pago.monto_mxn);
      const banco = Number(pago.comision_banco ?? 0);
      if (!Number.isFinite(tc) || tc <= 0 || !Number.isFinite(bruto) || bruto <= 0 || !Number.isFinite(banco) || banco < 0) return 0;
      return Math.max(0, bruto - banco) / tc;
    }
    if (pago.base_comision_doctor == null) return 0;
    const base = Number(pago.base_comision_doctor);
    return Number.isFinite(base) && base >= 0 ? base : 0;
  };

  const totalBaseClinicaMXN = pagosFiltrados
    .filter(pago => pago.moneda === "MXN")
    .reduce((total, pago) => total + baseClinicaCobro(pago), 0);

  const totalBaseClinicaUSD = pagosFiltrados
    .filter(pago => pago.moneda === "USD")
    .reduce((total, pago) => total + baseClinicaCobro(pago), 0);

  /*
  |--------------------------------------------------------------------------
  | COMPATIBILIDAD BASE CLÍNICA
  |--------------------------------------------------------------------------
  */

  const totalBaseClinica =
    totalBaseClinicaMXN;

  /*
  |--------------------------------------------------------------------------
  | COMISIONES DE DOCTORES POR MONEDA
  |--------------------------------------------------------------------------
  |
  | Se reconocen cobros de tratamientos Pendiente, En proceso y Finalizado.
  | Las comisiones liquidadas conservan su importe original histórico.
  |
  | La moneda de la comisión depende del pago real:
  |
  | Pago MXN -> comisión MXN
  | Pago USD -> comisión USD
  |
  | No convertimos monedas.
  |
  */

  const totalComisionesDoctorMXN =
    pagosFiltrados.reduce(
      (
        total,
        pago
      ) => {

        if (
          pago.moneda !==
          "MXN"
        ) {

          return total;

        }

        if (pago.comision_doctor_pagada === true) {
          const montoHistorico = pago.comision_doctor_monto_original;
          if (pago.comision_doctor_moneda_original === pago.moneda &&
              montoHistorico != null && Number.isFinite(Number(montoHistorico)) &&
              Number(montoHistorico) >= 0) {
            return total + Number(montoHistorico);
          }
          // Compatibilidad con liquidaciones anteriores sin detalle original.
          const montoPagado = pago.comision_doctor_pago_monto;
          if (pago.comision_doctor_pago_moneda === pago.moneda &&
              montoPagado != null && Number.isFinite(Number(montoPagado)) &&
              Number(montoPagado) >= 0) {
            return total + Number(montoPagado);
          }
        }

        const tratamiento =
          buscarTratamientoPago(
            pago
          );

        // Los cargos adicionales generan comisión sin repetir costos clínicos.
        if (pago.es_cargo_adicional === true) {
          if (!tratamiento || !["Finalizado", "En proceso", "Pendiente"].includes(String(tratamiento.estado))) {
            return total;
          }
          const comision = calcularComisionNeta(pago, tratamiento, 0);
          return total + (comision ?? 0);
        }

        if (
          !tratamiento ||
          !["Finalizado", "En proceso", "Pendiente"].includes(String(tratamiento.estado))
        ) {

          return total;

        }

        const doctor =
          doctores.find(
            (d) =>
              Number(d.id) ===
              Number(
                tratamiento.doctor_id
              )
          );

        const porcentaje =
          pago.comision_doctor_porcentaje !==
            null &&
          pago.comision_doctor_porcentaje !==
            undefined
            ? Number(
                pago.comision_doctor_porcentaje
              )
            : Number(
                doctor?.porcentaje || 0
              );

        const comision = calcularComisionNeta(
          pago,
          tratamiento,
          porcentaje
        );

        return total + (comision ?? 0);

      },
      0
    );

  const totalComisionesDoctorUSD =
    pagosFiltrados.reduce(
      (
        total,
        pago
      ) => {

        if (
          pago.moneda !==
          "USD"
        ) {

          return total;

        }

        if (pago.comision_doctor_pagada === true) {
          const montoHistorico = pago.comision_doctor_monto_original;
          if (pago.comision_doctor_moneda_original === pago.moneda &&
              montoHistorico != null && Number.isFinite(Number(montoHistorico)) &&
              Number(montoHistorico) >= 0) {
            return total + Number(montoHistorico);
          }
          // Compatibilidad con liquidaciones anteriores sin detalle original.
          const montoPagado = pago.comision_doctor_pago_monto;
          if (pago.comision_doctor_pago_moneda === pago.moneda &&
              montoPagado != null && Number.isFinite(Number(montoPagado)) &&
              Number(montoPagado) >= 0) {
            return total + Number(montoPagado);
          }
        }

        const tratamiento =
          buscarTratamientoPago(
            pago
          );

        // Los cargos adicionales generan comisión sin repetir costos clínicos.
        if (pago.es_cargo_adicional === true) {
          if (!tratamiento || !["Finalizado", "En proceso", "Pendiente"].includes(String(tratamiento.estado))) {
            return total;
          }
          const comision = calcularComisionNeta(pago, tratamiento, 0);
          return total + (comision ?? 0);
        }

        if (
          !tratamiento ||
          !["Finalizado", "En proceso", "Pendiente"].includes(String(tratamiento.estado))
        ) {

          return total;

        }

        const doctor =
          doctores.find(
            (d) =>
              Number(d.id) ===
              Number(
                tratamiento.doctor_id
              )
          );

        const porcentaje =
          pago.comision_doctor_porcentaje !==
            null &&
          pago.comision_doctor_porcentaje !==
            undefined
            ? Number(
                pago.comision_doctor_porcentaje
              )
            : Number(
                doctor?.porcentaje || 0
              );

        const comision = calcularComisionNeta(
          pago,
          tratamiento,
          porcentaje
        );

        return total + (comision ?? 0);

      },
      0
    );

  /*
  |--------------------------------------------------------------------------
  | COMPATIBILIDAD COMISIONES
  |--------------------------------------------------------------------------
  |
  | Finanzas todavía utiliza totalComisionesDoctor
  | como valor MXN.
  |
  */

  const totalComisionesDoctor =
    totalComisionesDoctorMXN;

  /*
  |--------------------------------------------------------------------------
  | GANANCIA NETA POR MONEDA
  |--------------------------------------------------------------------------
  |
  | MXN y USD permanecen completamente separados.
  |
  | gananciaNetaMXN conserva por ahora la lógica clínica existente:
  | base clínica - comisiones de doctores - gastos MXN.
  |
  | gananciaNetaUSD = base clínica USD - comisiones USD - gastos USD.
  |
  | NO convertimos MXN a USD ni USD a MXN.
  |
  */

  const gananciaNetaMXN =
    totalBaseClinicaMXN
    -
    totalComisionesDoctorMXN
    -
    totalGastosMXN;

  const gananciaNetaUSD =
    totalBaseClinicaUSD
    -
    totalComisionesDoctorUSD
    -
    totalGastosUSD;

  /*
  |--------------------------------------------------------------------------
  | COMPATIBILIDAD GANANCIA NETA
  |--------------------------------------------------------------------------
  |
  | Conservamos gananciaNeta porque Finanzas y Resumen todavía
  | utilizan este nombre.
  |
  */

  const gananciaNeta =
    gananciaNetaMXN;

  /*
  |--------------------------------------------------------------------------
  | GASTOS POR CATEGORÍA
  |--------------------------------------------------------------------------
  |
  | Este objeto se mantiene en MXN por compatibilidad.
  | Gastos.tsx ya realiza su propia separación de monedas.
  |
  */

  const gastosPorCategoria =
    gastosFiltrados
      .filter(
        (gasto) =>
          !gasto.moneda ||
          gasto.moneda ===
            "MXN"
      )
      .reduce<
        Record<string, number>
      >(
        (
          acumulado,
          gasto
        ) => {

          const categoria =
            gasto.categoria ||
            "Sin categoría";

          acumulado[categoria] =
            (
              acumulado[categoria] ||
              0
            )
            +
            Number(
              gasto.monto || 0
            );

          return acumulado;

        },
        {}
      );

  return {

    /*
    | Tratamientos
    */

    ingresos,

    cobrado,

    pendiente,

    /*
    | Cobros reales
    */

    cobradoMXN,

    cobradoUSD,

    cobradoDirectoMXN,

    cobradoDirectoUSD,

    /*
    | Gastos
    */

    totalGastos,

    totalGastosMXN,

    totalGastosUSD,

    /*
    | Clínica
    */

    totalBaseClinica,

    totalBaseClinicaMXN,

    totalBaseClinicaUSD,

    totalComisionesDoctor,

    totalComisionesDoctorMXN,

    totalComisionesDoctorUSD,

    gananciaNeta,

    gananciaNetaMXN,

    gananciaNetaUSD,

    /*
    | Métodos de pago
    */

    totalTarjeta,

    totalComisionBanco,

    totalTransferencia,

    totalTransferenciaMXN,

    totalTransferenciaUSD,

    /*
    | Caja
    */

    cajaMXN,

    cajaUSD,

    bancoMXN,

    pagosEspecialistasTransferenciaMXN,

    pagosComisionesDoctorEfectivoMXN,

    pagosComisionesDoctorEfectivoUSD,

    pagosComisionesDoctorTransferenciaMXN,

    /*
    | Categorías
    */

    gastosPorCategoria,

  };

}