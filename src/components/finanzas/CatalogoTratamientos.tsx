import { useState } from "react";

import { useLanguage }
  from "../../context/LanguageContext";

import type {
  Doctor,
} from "../../types/Doctor";

import type {
  TratamientoCatalogo,
  TratamientoMaestro,
  TipoTratamiento,
  UnidadCobro,
} from "../../types/TratamientoCatalogo";

type CatalogoTratamientosProps = {

  doctores: Doctor[];

  catalogoTratamientos:
    TratamientoCatalogo[];

  catalogoMaestroTratamientos:
    TratamientoMaestro[];

  guardarTratamientoCatalogo:
    (
      tratamiento:
        Omit<
          TratamientoCatalogo,
          "id"
        >
    ) => Promise<void>;

  actualizarTratamientoCatalogo:
    (
      id: number,
      cambios:
        Partial<
          Omit<
            TratamientoCatalogo,
            "id"
          >
        >
    ) => Promise<void>;

  cambiarEstadoTratamientoCatalogo:
    (
      id: number,
      activo: boolean
    ) => Promise<void>;

};

export default function CatalogoTratamientos({

  doctores,

  catalogoTratamientos,

  catalogoMaestroTratamientos,

  guardarTratamientoCatalogo,

  actualizarTratamientoCatalogo,

  cambiarEstadoTratamientoCatalogo,

}: CatalogoTratamientosProps) {

  const { language } = useLanguage();

  const es = language === "es";

  function traducirCategoria(
    categoriaTratamiento: string
  ) {

    const traducciones: Record<
      string,
      string
    > = es
      ? {
          Preventive: "Preventivo",
          Restorative: "Restaurativo",
          Endodontics: "Endodoncia",
          Periodontics: "Periodoncia",
          Surgery: "Cirugía",
          Prosthodontics: "Prótesis",
          Implants: "Implantes",
          Orthodontics: "Ortodoncia",
          Cosmetic: "Estética",
          Diagnostic: "Diagnóstico",
          Other: "Otro",
        }
      : {};

    return (
      traducciones[
        categoriaTratamiento
      ] ??
      categoriaTratamiento
    );

  }

  const [
    tratamientoMaestroId,
    setTratamientoMaestroId,
  ] = useState("");

  const [
    esPersonalizado,
    setEsPersonalizado,
  ] = useState(false);

  const [
    nombre,
    setNombre,
  ] = useState("");

  const [
    nombreEn,
    setNombreEn,
  ] = useState("");

  const [
    categoria,
    setCategoria,
  ] = useState("");

  const [
    tipo,
    setTipo,
  ] = useState<TipoTratamiento>(
    "clinica"
  );

  const [unidadCobro, setUnidadCobro] = useState<UnidadCobro>("manual");

  const unidadesCobro: Record<UnidadCobro, string> = {
    diente: es ? "Por diente" : "Per tooth",
    cuadrante: es ? "Por cuadrante" : "Per quadrant",
    arcada: es ? "Por arcada" : "Per arch",
    boca_completa: es ? "Boca completa" : "Full mouth",
    manual: es ? "Cantidad manual" : "Manual quantity",
  };

  const [
    precioMXN,
    setPrecioMXN,
  ] = useState("");

  const [
    precioUSD,
    setPrecioUSD,
  ] = useState("");

  const [
    costoEspecialistaMXN,
    setCostoEspecialistaMXN,
  ] = useState("");

  const [
    costoEspecialistaUSD,
    setCostoEspecialistaUSD,
  ] = useState("");

  const [
    doctorId,
    setDoctorId,
  ] = useState("");

  const [
    tratamientoEditandoId,
    setTratamientoEditandoId,
  ] = useState<number | null>(
    null
  );

  const [
    modalEdicionAbierto,
    setModalEdicionAbierto,
  ] = useState(false);

  function abrirNuevoTratamiento() {

    limpiarFormulario();

    setModalEdicionAbierto(true);

  }

  function limpiarFormulario() {

    setTratamientoMaestroId("");

    setEsPersonalizado(false);

    setNombre("");

    setNombreEn("");

    setCategoria("");

    setTipo(
      "clinica"
    );

    setUnidadCobro("manual");

    setPrecioMXN("");

    setPrecioUSD("");

    setCostoEspecialistaMXN("");

    setCostoEspecialistaUSD("");

    setDoctorId("");

    setTratamientoEditandoId(
      null
    );

    setModalEdicionAbierto(false);

  }

  async function guardar() {

    if (!tratamientoMaestroId && !esPersonalizado) {

      window.alert(
        es
          ? "Selecciona un tratamiento del catálogo maestro o elige tratamiento personalizado."
          : "Select a treatment from the master catalog or choose custom treatment."
      );

      return;

    }

    if (!nombre.trim()) {

      window.alert(
        es
          ? "Ingresa el nombre del tratamiento."
          : "Enter the treatment name."
      );

      return;

    }

    if (esPersonalizado && !nombreEn.trim()) {

      window.alert(
        es
          ? "Ingresa también el nombre del tratamiento en inglés."
          : "Also enter the treatment name in English."
      );

      return;

    }

    if (!categoria.trim() && !esPersonalizado) {

      window.alert(
        es
          ? "Selecciona una categoría."
          : "Select a category."
      );

      return;

    }

    const actual = catalogoTratamientos.find(
      (item) => item.id === tratamientoEditandoId
    );
    const normalizarNombre = (valor: string) => valor.trim().toLocaleLowerCase();
    const nombreDuplicado = (!actual || normalizarNombre(actual.nombre) !== normalizarNombre(nombre)) &&
      catalogoTratamientos.some((item) => item.id !== tratamientoEditandoId &&
        normalizarNombre(item.nombre) === normalizarNombre(nombre));
    if (nombreDuplicado) {
      window.alert(es ? "Ya existe un tratamiento con ese nombre." : "A treatment with that name already exists.");
      return;
    }

    const datosTratamiento = {

      nombre:
        nombre.trim(),

      nombre_en:
        actual && actual.nombre_en == null &&
        nombreEn.trim() === (catalogoMaestroTratamientos.find(
          (maestro) => maestro.id === actual.tratamiento_maestro_id
        )?.nombre_en ?? "").trim()
          ? null
          : nombreEn.trim() || null,

      tratamiento_maestro_id:
        tratamientoMaestroId
          ? Number(tratamientoMaestroId)
          : null,

      categoria:
        categoria.trim() || "Other",

      tipo,

      unidad_cobro: unidadCobro,

      precio_mxn:
        Number(
          precioMXN || 0
        ),

      precio_usd:
        Number(
          precioUSD || 0
        ),

      costo_especialista_mxn:
        tipo === "especialista"
          ? Number(
              costoEspecialistaMXN || 0
            )
          : 0,

      costo_especialista_usd:
        tipo === "especialista"
          ? Number(
              costoEspecialistaUSD || 0
            )
          : 0,

      doctor_id:
        tipo === "especialista"
          && doctorId

          ? Number(
              doctorId
            )

          : null,

      activo: true,

    };

    if (
      tratamientoEditandoId !==
      null
    ) {

      const tratamientoActual =
        catalogoTratamientos.find(
          (tratamiento) =>
            tratamiento.id ===
            tratamientoEditandoId
        );

      await actualizarTratamientoCatalogo(

        tratamientoEditandoId,

        {
          ...datosTratamiento,

          activo:
            tratamientoActual
              ?.activo ?? true,
        }

      );

    } else {

      await guardarTratamientoCatalogo(
        datosTratamiento
      );

    }

    limpiarFormulario();

  }

  function editarTratamiento(
    tratamiento:
      TratamientoCatalogo
  ) {

    setTratamientoEditandoId(
      tratamiento.id
    );

    setTratamientoMaestroId(
      tratamiento.tratamiento_maestro_id
        ? String(tratamiento.tratamiento_maestro_id)
        : ""
    );

    setEsPersonalizado(
      !tratamiento.tratamiento_maestro_id
    );

    setNombre(
      tratamiento.nombre
    );

    setNombreEn(
      tratamiento.nombre_en ?? catalogoMaestroTratamientos.find(
        (maestro) => maestro.id === tratamiento.tratamiento_maestro_id
      )?.nombre_en ?? ""
    );

    setCategoria(
      tratamiento.categoria
    );

    setTipo(
      tratamiento.tipo
    );

    setUnidadCobro(tratamiento.unidad_cobro ?? "manual");

    setPrecioMXN(
      String(
        tratamiento.precio_mxn ?? 0
      )
    );

    setPrecioUSD(
      String(
        tratamiento.precio_usd ?? 0
      )
    );

    setCostoEspecialistaMXN(
      String(
        tratamiento
          .costo_especialista_mxn ??
        0
      )
    );

    setCostoEspecialistaUSD(
      String(
        tratamiento
          .costo_especialista_usd ??
        0
      )
    );

    setDoctorId(
      tratamiento.doctor_id
        ? String(
            tratamiento.doctor_id
          )
        : ""
    );

    setModalEdicionAbierto(true);

  }

  return (

    <div
      className="
        space-y-6
      "
    >

      <div
        className="
          overflow-hidden
          rounded-[22px]
          border
          border-[var(--mint-border)]
          bg-[var(--mint-bg-card)]
          shadow-[0_10px_30px_rgba(15,42,65,0.06)]
        "
      >

        <div
          className="
            flex
            flex-wrap
            items-center
            justify-between
            gap-4
            px-6
            py-5
            relative
            border-b
            border-white/10
            bg-[linear-gradient(120deg,#102f4f_0%,#1b4f68_52%,#0b8f80_100%)]
            after:absolute
            after:inset-x-0
            after:bottom-0
            after:h-[3px]
            after:bg-[linear-gradient(90deg,#0b8f80_0%,#63c8b2_55%,#d8bd72_100%)]
          "
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] font-extrabold !text-[#a9f0dc]">
              {es ? "Catálogo clínico" : "Clinical catalog"}
            </p>
            <h3 className="mt-1 text-xl font-bold !text-white">
              {es ? "Tratamientos Configurados" : "Configured Treatments"}
            </h3>
            <p className="mt-1 text-sm !text-white/85">
              {es
                ? "Administra tratamientos, precios de clínica y costos de especialistas."
                : "Manage treatments, clinic prices and specialist costs."}
            </p>
          </div>

          <button
            type="button"
            onClick={abrirNuevoTratamiento}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-white/25
              !bg-white
              px-4
              py-2.5
              text-sm
              font-bold
              !text-[#102f4f]
              shadow-[0_7px_18px_rgba(11,143,128,0.18)]
              transition
              hover:-translate-y-0.5
              hover:!bg-[#eaf8f5]
            "
          >
            <span className="text-lg leading-none">+</span>
            {es ? "Nuevo tratamiento" : "New treatment"}
          </button>
        </div>

        <div
          className="
            overflow-x-auto
            p-4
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

                <th className="p-3 text-left">

                  {es ? "Tratamiento" : "Treatment"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Categoría" : "Category"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Tipo" : "Type"}

                </th>

                <th className="p-3 text-left">
                  {es ? "Unidad de cobro" : "Billing unit"}
                </th>

                <th className="p-3 text-left">

                  {es ? "Precio MXN" : "Price MXN"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Precio USD" : "Price USD"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Precio Especialista MXN" : "Specialist Price MXN"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Precio Especialista USD" : "Specialist Price USD"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Estado" : "Status"}

                </th>

                <th className="p-3 text-left">

                  {es ? "Acción" : "Action"}

                </th>

              </tr>

            </thead>

            <tbody>

              {
                catalogoTratamientos.map(
                  (tratamiento) => (

                    <tr
                      key={
                        tratamiento.id
                      }
                      className="
                        mint-table-row
                      "
                    >

                      <td
                        className="
                          p-3
                          font-semibold
                          mint-text-primary
                        "
                      >

                        {
                          es
                            ? tratamiento.nombre
                            : tratamiento.nombre_en ||
                              catalogoMaestroTratamientos.find(
                                (maestro) =>
                                  maestro.id ===
                                  tratamiento.tratamiento_maestro_id
                              )?.nombre_en ||
                              tratamiento.nombre
                        }

                      </td>

                      <td className="p-3">

                        <span
                          className="
                            mint-badge
                            mint-badge-muted
                          "
                        >

                          {
                            traducirCategoria(
                              tratamiento.categoria
                            )
                          }

                        </span>

                      </td>

                      <td className="p-3">

                        <span
                          className={`
                            mint-badge

                            ${
                              tratamiento.tipo ===
                              "clinica"

                                ? "mint-badge-primary"

                                : "mint-badge-accent"
                            }
                          `}
                        >

                          {
                            tratamiento.tipo ===
                            "clinica"

                              ? es ? "Clínica" : "Clinic"

                              : es ? "Especialista" : "Specialist"
                          }

                        </span>

                      </td>

                      <td className="p-3 font-medium mint-text-primary">
                        {unidadesCobro[tratamiento.unidad_cobro ?? "manual"]}
                      </td>

                      <td
                        className="
                          p-3
                          font-medium
                          mint-text-primary
                        "
                      >

                        $

                        {
                          Number(
                            tratamiento
                              .precio_mxn ||
                            0
                          ).toLocaleString()
                        }

                      </td>

                      <td
                        className="
                          p-3
                          font-medium
                          mint-text-primary
                        "
                      >

                        $

                        {
                          Number(
                            tratamiento
                              .precio_usd ||
                            0
                          ).toLocaleString()
                        }

                      </td>

                      <td
                        className="
                          p-3
                          mint-text-secondary
                        "
                      >

                        {
                          tratamiento.tipo ===
                          "especialista"

                            ? `$${Number(
                                tratamiento
                                  .costo_especialista_mxn ||
                                0
                              ).toLocaleString()}`

                            : "-"
                        }

                      </td>

                      <td
                        className="
                          p-3
                          mint-text-secondary
                        "
                      >

                        {
                          tratamiento.tipo ===
                          "especialista"

                            ? `$${Number(
                                tratamiento
                                  .costo_especialista_usd ||
                                0
                              ).toLocaleString()}`

                            : "-"
                        }

                      </td>

                      <td className="p-3">

                        <span
                          className={`
                            mint-badge

                            ${
                              tratamiento.activo

                                ? "mint-badge-success"

                                : "mint-badge-muted"
                            }
                          `}
                        >

                          {
                            tratamiento.activo
                              ? es ? "Activo" : "Active"
                              : es ? "Inactivo" : "Inactive"
                          }

                        </span>

                      </td>

                      <td className="p-3">

                        <div
                          className="
                            flex
                            gap-2
                            flex-wrap
                          "
                        >

                          <button
                            onClick={() =>
                              editarTratamiento(
                                tratamiento
                              )
                            }
                            className="
                              mint-btn
                              mint-btn-action
                              mint-btn-sm
                            "
                          >

                            {es ? "Editar" : "Edit"}

                          </button>

                          <button
                            onClick={() =>
                              cambiarEstadoTratamientoCatalogo(
                                tratamiento.id,
                                !tratamiento.activo
                              )
                            }
                            className="
                              mint-btn
                              mint-btn-neutral
                              mint-btn-sm
                            "
                          >

                            {
                              tratamiento.activo
                                ? es ? "Desactivar" : "Deactivate"
                                : es ? "Activar" : "Activate"
                            }

                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )
              }

            </tbody>

          </table>

        </div>

      </div>

      {
        modalEdicionAbierto && (

          <div
            className="
              fixed
              inset-0
              z-[100]
              flex
              items-center
              justify-center
              p-4
              bg-[rgba(15,42,65,0.66)]
              backdrop-blur-[3px]
            "
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                limpiarFormulario();
              }
            }}
          >

            <div
              className="
                w-full
                max-w-3xl
                max-h-[92vh]
                overflow-y-auto
                rounded-[24px]
                border
                border-white/20
                bg-[var(--mint-bg-card)]
                shadow-[0_30px_90px_rgba(15,42,65,0.34)]
              "
            >

              <div
                className="
                  sticky
                  top-0
                  z-10
                  flex
                  items-center
                  justify-between
                  gap-4
                  px-6
                  py-5
                  border-b
                  border-white/10
                  bg-[linear-gradient(120deg,#1b4f68_0%,#23677a_52%,#249884_100%)]
                "
              >

                <div>
                  <p
                    className="
                      text-xs
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-[var(--mint-teal-soft)]
                    "
                  >
                    {
                      tratamientoEditandoId !== null
                        ? es ? "Tratamiento configurado" : "Configured treatment"
                        : es ? "Catálogo clínico" : "Clinical catalog"
                    }
                  </p>

                  <h3
                    className="
                      mt-1
                      text-xl
                      font-bold
                      text-white
                    "
                  >
                    {
                      tratamientoEditandoId !== null
                        ? es ? "Editar Tratamiento" : "Edit Treatment"
                        : es ? "Nuevo Tratamiento" : "New Treatment"
                    }
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="
                    w-9
                    h-9
                    rounded-xl
                    border
                    border-white/20
                    bg-white/10
                    text-xl
                    leading-none
                    text-white
                    transition
                    hover:bg-white/20
                  "
                  aria-label={es ? "Cerrar" : "Close"}
                >
                  ×
                </button>

              </div>

              <div className="p-6 bg-[var(--mint-app-bg)]">

                <div
                  className="
                    grid
                    md:grid-cols-2
                    gap-4
                  "
                >

                  <select
                    value={tratamientoMaestroId}
                    disabled={esPersonalizado || tratamientoEditandoId !== null}
                    onChange={(e) => {
                      const valor = e.target.value;
                      setTratamientoMaestroId(valor);

                      const maestro = catalogoMaestroTratamientos.find(
                        (item) => item.id === Number(valor)
                      );

                      if (maestro) {
                        setNombre(maestro.nombre_es);
                        setNombreEn(maestro.nombre_en);
                        setCategoria(maestro.categoria);
                      } else {
                        setNombre("");
                        setNombreEn("");
                        setCategoria("");
                      }
                    }}
                    className="mint-input w-full p-3 md:col-span-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {es ? "Seleccionar tratamiento" : "Select treatment"}
                    </option>
                    {catalogoMaestroTratamientos.map((tratamiento) => (
                      <option key={tratamiento.id} value={tratamiento.id}>
                        {es ? tratamiento.nombre_es : tratamiento.nombre_en}
                        {" — "}
                        {traducirCategoria(tratamiento.categoria)}
                      </option>
                    ))}
                  </select>

                  <label className="md:col-span-2 inline-flex items-center gap-3 rounded-xl border border-[var(--mint-border)] bg-[var(--mint-bg-card)] p-3 cursor-pointer text-sm font-semibold text-[var(--mint-navy)]">
                    <input
                      type="checkbox"
                      checked={esPersonalizado}
                      disabled={tratamientoEditandoId !== null}
                      onChange={(e) => {
                        const personalizado = e.target.checked;
                        setEsPersonalizado(personalizado);
                        setTratamientoMaestroId("");
                        setNombre("");
                        setNombreEn("");
                        setCategoria(personalizado ? "Other" : "");
                      }}
                      className="h-4 w-4 cursor-pointer accent-[var(--mint-primary)]"
                    />
                    {es ? "Tratamiento personalizado" : "Custom treatment"}
                  </label>

                  {
                    (esPersonalizado || tratamientoEditandoId !== null)

                      ? (

                        <>

                          <input
                            type="text"
                            placeholder={es ? "Nombre en español" : "Spanish name"}
                            value={nombre}
                            onChange={(e) =>
                              setNombre(
                                e.target.value
                              )
                            }
                            className="
                              mint-input
                              w-full
                              p-3
                            "
                          />

                          <input
                            type="text"
                            placeholder={es ? "Nombre en inglés" : "English name"}
                            value={nombreEn}
                            onChange={(e) =>
                              setNombreEn(
                                e.target.value
                              )
                            }
                            className="
                              mint-input
                              w-full
                              p-3
                            "
                          />



                        </>

                      )

                      : tratamientoMaestroId

                        ? (

                          <>

                            <div className="mint-card p-4">
                              <p className="text-xs font-semibold mint-text-muted">
                                {es ? "Tratamiento" : "Treatment"}
                              </p>
                              <p className="mt-1 font-semibold mint-text-primary">
                                {es ? nombre : nombreEn}
                              </p>
                            </div>



                          </>

                        )

                        : null
                  }

                  <label className="md:col-span-2 flex flex-col gap-2 text-sm font-semibold mint-text-primary">
                    {es ? "Unidad de cobro" : "Billing unit"}
                    <select
                      value={unidadCobro}
                      onChange={(e) => setUnidadCobro(e.target.value as UnidadCobro)}
                      className="mint-input w-full p-3"
                    >
                      {(Object.keys(unidadesCobro) as UnidadCobro[]).map((unidad) => (
                        <option key={unidad} value={unidad}>
                          {unidadesCobro[unidad]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <input
                    type="number"
                    placeholder={es ? "Precio clínica MXN" : "Clinic price MXN"}
                    value={precioMXN}
                    onChange={(e) =>
                      setPrecioMXN(
                        e.target.value
                      )
                    }
                    className="
                      mint-input
                      w-full
                      p-3
                    "
                  />

                  <input
                    type="number"
                    placeholder={es ? "Precio clínica USD" : "Clinic price USD"}
                    value={precioUSD}
                    onChange={(e) =>
                      setPrecioUSD(
                        e.target.value
                      )
                    }
                    className="
                      mint-input
                      w-full
                      p-3
                    "
                  />

                  <div className="md:col-span-2 flex flex-col gap-3 rounded-2xl border border-[var(--mint-border)] bg-[var(--mint-bg-card)] p-4 sm:flex-row sm:items-center">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-3 text-sm font-semibold text-[var(--mint-navy)]">
                      <input
                        type="checkbox"
                        checked={tipo === "especialista"}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTipo("especialista");
                          } else {
                            setTipo("clinica");
                            setDoctorId("");
                            setCostoEspecialistaMXN("");
                            setCostoEspecialistaUSD("");
                          }
                        }}
                        className="h-4 w-4 cursor-pointer accent-[var(--mint-primary)]"
                      />
                      {es ? "Especialista" : "Specialist"}
                    </label>

                    {tipo === "especialista" && (
                      <select
                        value={doctorId}
                        onChange={(e) => {
                          const nuevoDoctorId = e.target.value;
                          setDoctorId(nuevoDoctorId);
                          if (!nuevoDoctorId) {
                            setCostoEspecialistaMXN("");
                            setCostoEspecialistaUSD("");
                          }
                        }}
                        className="mint-input w-full min-w-0 flex-1 p-3"
                      >
                        <option value="">
                          {es ? "Seleccionar especialista" : "Select specialist"}
                        </option>
                        {doctores.map((doctor) => (
                          <option key={doctor.id} value={doctor.id}>
                            {doctor.nombre}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {
                    tipo === "especialista" && (

                      <>

                        <input
                          type="number"
                          placeholder={es ? "Precio especialista MXN" : "Specialist price MXN"}
                          value={costoEspecialistaMXN}
                          onChange={(e) =>
                            setCostoEspecialistaMXN(
                              e.target.value
                            )
                          }
                          className="
                            mint-input
                            w-full
                            p-3
                          "
                        />

                        <input
                          type="number"
                          placeholder={es ? "Precio especialista USD" : "Specialist price USD"}
                          value={costoEspecialistaUSD}
                          onChange={(e) =>
                            setCostoEspecialistaUSD(
                              e.target.value
                            )
                          }
                          className="
                            mint-input
                            w-full
                            p-3
                          "
                        />

                      </>

                    )
                  }

                </div>

              </div>

              <div
                className="
                  sticky
                  bottom-0
                  flex
                  justify-end
                  gap-3
                  px-6
                  py-4
                  border-t
                  border-[var(--mint-border)]
                  bg-[var(--mint-bg-card)]
                "
              >

                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="
                    mint-btn
                    mint-btn-neutral
                    px-4
                    py-2.5
                  "
                >
                  {es ? "Cancelar" : "Cancel"}
                </button>

                <button
                  type="button"
                  onClick={guardar}
                  className="
                    mint-btn
                    mint-btn-primary
                    px-5
                    py-2.5
                  "
                >
                  {
                    tratamientoEditandoId !== null
                      ? es ? "Guardar cambios" : "Save changes"
                      : es ? "Guardar tratamiento" : "Save treatment"
                  }
                </button>

              </div>

            </div>

          </div>

        )
      }

    </div>

  );

}