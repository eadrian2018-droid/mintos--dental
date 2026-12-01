export type PagoComisionNeta = {
  moneda?: string | null;
  monto_mxn?: number | null;
  monto_original?: number | null;
  monto_aplicado_moneda_tratamiento?: number | null;
  tipo_cambio?: number | null;
  comision_banco?: number | null;
  comision_doctor_porcentaje?: number | null;
  es_cargo_adicional?: boolean | null;
  cargo_adicional_id?: number | null;

  // FIN04: recuperación acumulada desde Supabase.
  comision_banco_recuperacion?: number | null;
  laboratorio_recuperado?: number | null;
  especialista_recuperado?: number | null;
  laboratorio_pendiente?: number | null;
  especialista_pendiente?: number | null;
  base_comision_doctor?: number | null;
};

export type TratamientoComisionNeta = {
  total_original?: number | null;
  moneda_precio?: string | null;
  tipo_cambio?: number | null;
  laboratorio?: number | null;
  especialista?: number | null;
  moneda_laboratorio?: string | null;
  moneda_especialista?: string | null;
};

const n = (v: unknown) => Number(v);

const redondear = (v: number) =>
  Math.round((v + Number.EPSILON) * 100) / 100;

/**
 * Proyección de la comisión calculada en Supabase.
 * No autoriza liquidaciones.
 * null indica datos insuficientes o inválidos.
 */
export function calcularComisionNeta(
  pago: PagoComisionNeta,
  _tratamiento: TratamientoComisionNeta,
  porcentajeDoctor: number
): number | null {
  const moneda = pago.moneda;

  const tcPago =
    moneda === "USD" ? n(pago.tipo_cambio) : 1;

  const cobroMxn = n(pago.monto_mxn);

  const porcentaje =
    pago.comision_doctor_porcentaje == null
      ? porcentajeDoctor
      : n(pago.comision_doctor_porcentaje);

  const banco = n(pago.comision_banco ?? 0);

  if (
    !["MXN", "USD"].includes(moneda ?? "") ||
    !Number.isFinite(tcPago) ||
    tcPago <= 0 ||
    !Number.isFinite(cobroMxn) ||
    cobroMxn <= 0 ||
    !Number.isFinite(porcentaje) ||
    porcentaje < 0 ||
    porcentaje > 100 ||
    !Number.isFinite(banco) ||
    banco < 0
  ) {
    return null;
  }

  // Mantener el cálculo existente para cargos adicionales.
  if (pago.es_cargo_adicional === true) {
    if (pago.comision_doctor_porcentaje == null) {
      return null;
    }

    const netoMxn = Math.max(0, cobroMxn - banco);

    const comisionMxn = redondear(
      (netoMxn * porcentaje) / 100
    );

    return moneda === "USD"
      ? redondear(comisionMxn / tcPago)
      : comisionMxn;
  }

  // Supabase es la fuente del cálculo acumulativo.
  if (pago.base_comision_doctor == null) {
    return null;
  }

  const baseComision = n(pago.base_comision_doctor);

  if (
    !Number.isFinite(baseComision) ||
    baseComision < 0
  ) {
    return null;
  }

  const netoMxn = baseComision * tcPago;

  const comisionMxn = redondear(
    (netoMxn * porcentaje) / 100
  );

  return moneda === "USD"
    ? redondear(comisionMxn / tcPago)
    : comisionMxn;
}