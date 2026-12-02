import { useState } from "react";
import { obtenerFechaCalendarioMintOS } from "../../hooks/usePeriodo";

type Periodo = "semana" | "semana_pasada" | "mes" | "anio" | "historico" | "personalizado";
type Props = { es: boolean; periodo: Periodo; inicio: string; onChange: (periodo: Periodo, inicio: string, fin: string) => void };

export default function SelectorPeriodo({ es, periodo, inicio, onChange }: Props) {
  const [cantidad, setCantidad] = useState(52);
  const hoy = obtenerFechaCalendarioMintOS(new Date())!;
  const lunes = new Date(`${hoy}T12:00:00Z`);
  lunes.setUTCDate(lunes.getUTCDate() - (lunes.getUTCDay() + 6) % 7);
  const fecha = (dias: number) => { const d = new Date(lunes); d.setUTCDate(d.getUTCDate() + dias); return d.toISOString().slice(0, 10); };
  const formato = (valor: string) => new Date(`${valor}T12:00:00Z`).toLocaleDateString(es ? "es-MX" : "en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const semanas = Array.from({ length: cantidad }, (_, i) => ({ inicio: fecha(-7*i), fin: fecha(6-7*i) }));
  const semanal = ["semana", "semana_pasada", "personalizado"].includes(periodo);
  const valor = periodo === "semana" ? fecha(0) : periodo === "semana_pasada" ? fecha(-7) : periodo === "personalizado" ? inicio : "";
  const clase = (activo: boolean) => `rounded-lg px-3 py-2 text-sm font-semibold ${activo ? "!bg-white !text-[#102f4f] shadow-sm" : "!text-white hover:bg-white/10"}`;
  return <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/20 bg-white/10 p-1 self-start">
    <select aria-label={es ? "Seleccionar semana" : "Select week"} className={`${clase(semanal)} max-w-full`} value={valor} onChange={e => {
      if (e.target.value === "mas") { setCantidad(n => n + 52); return; }
      const semana = semanas.find(s => s.inicio === e.target.value);
      if (semana) onChange("personalizado", semana.inicio, semana.fin);
    }}>
      <option value="" disabled className="text-[#102f4f]">{es ? "Semana" : "Week"}</option>
      {valor && !semanas.some(s => s.inicio === valor) && <option value={valor} className="text-[#102f4f]">{valor}</option>}
      {semanas.map((s,i) => <option key={s.inicio} value={s.inicio} className="text-[#102f4f]">{formato(s.inicio)} – {formato(s.fin)}{i === 0 ? (es ? " (actual)" : " (current)") : ""}</option>)}
      <option value="mas" className="text-[#102f4f]">{es ? "Más semanas…" : "More weeks…"}</option>
    </select>
    {([ ["mes", "Mes", "Month"], ["anio", "Año", "Year"], ["historico", "Histórico", "History"] ] as const).map(([p,esp,eng]) => <button key={p} type="button" aria-pressed={periodo === p} className={clase(periodo === p)} onClick={() => onChange(p,"", "")}>{es ? esp : eng}</button>)}
  </div>;
}
