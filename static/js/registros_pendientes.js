

document.addEventListener("DOMContentLoaded", cargarRegistrosPendientes);

async function cargarRegistrosPendientes() {
  const estadoEl = document.getElementById("estado-consulta");
  const tablaEl = document.getElementById("tabla-pendientes");
  const tbodyEl = document.getElementById("cuerpo-pendientes");
  const detalleEl = document.getElementById("panel-detalle");
  const BASE_URL = 'http://127.0.0.1:8000';

  estadoEl.textContent = "Consultando registros pendientes...";
  tablaEl.style.display = "none";
  detalleEl.style.display = "none";
  tbodyEl.innerHTML = "";

  try {
    const response = await fetch(`${BASE_URL}/api/admin/asistencias/pendientes`);
    let data = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      estadoEl.textContent = data.detail || "Ocurrió un error al consultar los registros pendientes.";
      return;
    }

    const incidencias = Array.isArray(data.incidencias) ? data.incidencias : [];
    if (incidencias.length === 0) {
      estadoEl.textContent = data.mensaje || "No hay incidencias registradas.";
      return;
    }

    const total = data.total_incidencias ?? incidencias.length;
    estadoEl.textContent = `Registros pendientes encontrados: ${total}`;
    tablaEl.style.display = "table";

    incidencias.forEach((item) => {
      const tr = document.createElement("tr");

      const textoEstado = item.autocompletado
        ? `${item.estado ?? "-"} (Autocompletado)`
        : (item.estado ?? "-");

      const motivoPrincipal = (Array.isArray(item.motivos) && item.motivos.length > 0)
        ? item.motivos.join(" | ")
        : (item.detalle || "Incidencia detectada");

      const tdFecha = document.createElement("td");
      tdFecha.textContent = item.fecha ?? "-";

      const tdEmpleado = document.createElement("td");
      tdEmpleado.textContent = item.empleado ?? "-";

      const tdEstado = document.createElement("td");
      tdEstado.textContent = textoEstado;

      const tdIncidencia = document.createElement("td");
      tdIncidencia.textContent = motivoPrincipal;

      const tdAccion = document.createElement("td");
      const btnDetalle = document.createElement("button");
      btnDetalle.type = "button";
      btnDetalle.className = "btn-ver-detalle";
      btnDetalle.textContent = "Ver detalle";

      btnDetalle.addEventListener("click", () => {
        document.getElementById("det-id").textContent = item.asistencia_id ?? "-";
        document.getElementById("det-empleado").textContent = item.empleado ?? "-";
        document.getElementById("det-fecha").textContent = item.fecha ?? "-";
        document.getElementById("det-estado").textContent = item.estado ?? "-";
        document.getElementById("det-autocompletado").textContent = item.autocompletado ? "Sí (Automático)" : "No";
        document.getElementById("det-entrada").textContent = item.hora_entrada || "Sin registro";
        document.getElementById("det-salida").textContent = item.hora_salida || "Sin registro";
        document.getElementById("det-fuera").textContent = item.hora_fuera ?? "Sin registro";
        document.getElementById("det-motivos").textContent =
          (Array.isArray(item.motivos) && item.motivos.length > 0)
            ? item.motivos.join(" / ")
            : (item.detalle || "-");

        const btnCorregir = document.getElementById("btn-corregir-incidencia");
        if (btnCorregir) {
          btnCorregir.onclick = () => {
            const params = new URLSearchParams({
              dni: item.dni ?? "",
              fecha: item.fecha ?? ""
            });
            window.location.href = `modificarasistencia.html?${params.toString()}`;
          };
        }

        detalleEl.style.display = "block";
      });

      tdAccion.appendChild(btnDetalle);
      tr.append(tdFecha, tdEmpleado, tdEstado, tdIncidencia, tdAccion);
      tbodyEl.appendChild(tr);
    });
  } catch (error) {
    estadoEl.textContent = "Ocurrió un error en la consulta.";
  }
}