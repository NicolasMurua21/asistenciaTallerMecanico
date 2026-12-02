document.addEventListener("DOMContentLoaded", () => {
  const BASE_URL = "http://127.0.0.1:8000";
  const selectEmpleado = document.getElementById("select-empleado");
  const selectEstado = document.getElementById("select-nuevo-estado");
  const btnGuardar = document.getElementById("btn-guardar-cambios");

  async function cargarEmpleados() {
  try {
    const response = await fetch(`${BASE_URL}/api/admin/empleados/activos`);
    const resultado = await response.json();
    const empleados = Array.isArray(resultado.empleados) ? resultado.empleados : [];

    selectEmpleado.innerHTML = `<option value="">Seleccionar un empleado...</option>`;

    empleados.forEach((emp) => {
      const dni = String(emp.documento ?? "").trim();
      if (!dni || dni === "-") return;

      const apellido = (emp.apellido ?? "").trim();
      const nombre = (emp.nombre ?? "").trim();
      const nombreCompleto = apellido && nombre
        ? `${apellido}, ${nombre}`
        : (apellido || nombre || `Empleado ${dni}`);

      const option = document.createElement("option");
      option.value = dni;
      option.textContent = `${nombreCompleto} (DNI: ${dni})`;
      selectEmpleado.appendChild(option);
    });
  } catch (error) {
    console.error("Error al cargar la lista de empleados:", error);
  }
}

  async function cargarEstados() {
    try {
      const response = await fetch(`${BASE_URL}/api/admin/estados`);
      const resultado = await response.json();
      const estados = resultado.estados || [];

      if (selectEstado) {
        selectEstado.innerHTML = `<option value="">Sin cambios en el estado...</option>`;
        estados.forEach((est) => {
          const option = document.createElement("option");
          option.value = est.id;
          option.textContent = est.nombre;
          selectEstado.appendChild(option);
        });
      }
    } catch (error) {
      console.error("Error al cargar los estados de asistencia:", error);
    }
  }

  cargarEmpleados();
  cargarEstados();

  if (btnGuardar) {
    btnGuardar.addEventListener("click", async (e) => {
      e.preventDefault();

      const dni = selectEmpleado.value;
      const fechaEmpleado = document.getElementById("input-fecha").value;
      const motivo = document.getElementById("input-motivo").value.trim();
      const nuevoEstado = selectEstado ? selectEstado.value : "";

      if (!dni) {
        alert("Por favor selecciona un empleado.");
        return;
      }

      if (!fechaEmpleado) {
        alert("Por favor selecciona una fecha.");
        return;
      }

      if (!motivo) {
        alert("El motivo de la modificación es obligatorio.");
        return;
      }

      const camposModificar = [];
      const payload = {
        motivo: motivo,
      };

      const mapeoCampos = [
        { inputId: "input-nuevo-ingreso", campoBackend: "hora_entrada" },
        { inputId: "input-nueva-salida-int", campoBackend: "salida_intermedia" },
        { inputId: "input-nuevo-reingreso", campoBackend: "reingreso" },
        { inputId: "input-nuevo-egreso", campoBackend: "hora_salida" },
      ];

      mapeoCampos.forEach((item) => {
        const valorInput = document.getElementById(item.inputId)?.value;
        if (valorInput) {
          camposModificar.push(item.campoBackend);
          payload[item.campoBackend] = valorInput;
        }
      });

      if (nuevoEstado) {
        camposModificar.push("estado_asistencia");
        payload.estado_asistencia = nuevoEstado;
      }

      if (camposModificar.length === 0) {
        alert("Debes modificar al menos un horario o cambiar el estado.");
        return;
      }

      payload.camposModificar = camposModificar;

      try {
        const response = await fetch(
          `${BASE_URL}/api/admin/empleados/${dni}/asistencias/${fechaEmpleado}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );

        const resultado = await response.json();

        if (response.ok) {
          alert("¡Modificación guardada con éxito!");
          location.reload();
        } else {
          alert("Error: " + (resultado.detail || "No se pudo procesar la modificación."));
        }
      } catch (error) {
        console.error("Error de red:", error);
        alert("Error al conectar con el servidor.");
      }
    });
  }

  setTimeout(() => {
    const params = new URLSearchParams(window.location.search);
    const dni = params.get("dni");
    const fecha = params.get("fecha");

    if (dni && selectEmpleado) {
      if (!Array.from(selectEmpleado.options).some((o) => o.value === dni)) {
        const opt = document.createElement("option");
        opt.value = dni;
        opt.textContent = `Empleado (DNI: ${dni})`;
        selectEmpleado.appendChild(opt);
      }
      selectEmpleado.value = dni;
    }

    if (fecha) {
      const inputFecha = document.getElementById("input-fecha");
      if (inputFecha) inputFecha.value = fecha;
    }
  }, 300);
});