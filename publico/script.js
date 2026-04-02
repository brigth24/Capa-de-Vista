const API_URL = "http://localhost:3000/api";

document.addEventListener("DOMContentLoaded", function () {

  // --- LÓGICA DE LOGIN ---
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const usuario = document.getElementById("usuario").value.trim();
      const clave = document.getElementById("clave").value.trim();
      const loginError = document.getElementById("loginError");
      loginError.style.display = "none";

      // Acceso Admin (Estático)
      if (usuario === "admin" && clave === "1234expo") {
        sessionStorage.setItem("adminLogged", "true");
        window.location.href = "admin.html";
        return;
      }

      try {
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dni: usuario, contrasena: clave })
        });

        const data = await response.json();

        if (response.ok) {
          sessionStorage.setItem("clienteLogged", JSON.stringify(data.user));
          window.location.href = "paginaprincipalcliente.html";
        } else {
          loginError.style.display = "block";
          loginError.textContent = data.error || "Error en el inicio de sesión";
        }
      } catch (err) {
        console.error("Error:", err);
        alert("No se pudo conectar con el servidor.");
      }
    });
  }

  // --- LÓGICA DE REGISTRO ---
  const registroForm = document.getElementById("registroForm");
  if (registroForm) {
    registroForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const datos = {
        dni: document.getElementById("dni").value.trim(),
        nombre: document.getElementById("nombre").value.trim(),
        edad: document.getElementById("edad").value,
        telefono: document.getElementById("telefono").value.trim(),
        correo: document.getElementById("correo").value.trim(),
        contrasena: document.getElementById("contrasena").value
      };

      const regError = document.getElementById("regError");
      const regOk = document.getElementById("regOk");

      limpiarEstilos();
      regError.style.display = "none";

      try {
        const response = await fetch(`${API_URL}/registro`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (response.ok) {
          regOk.style.display = "block";
          regOk.textContent = "¡Registro exitoso! Redirigiendo...";
          setTimeout(() => { window.location.href = "login.html"; }, 1600);
        } else {
          regError.style.display = "block";
          regError.textContent = result.error;
        }
      } catch (err) {
        alert("Error de conexión con el servidor.");
      }
    });
  }

  // Carga inicial para el panel de administración
  // NOTA: Se ha quitado el chequeo del 'tablaBody' para que la página cargue los gráficos primero
});

// --- FUNCIONES DE RENDERIZADO PARA EL ADMIN (CON FETCH) ---

async function renderTabla() {
  const tablaBody = document.getElementById("tablaBody");
  const contador = document.getElementById("contador");

  try {
    const response = await fetch(`${API_URL}/clientes`);
    const clientes = await response.json();

    if (contador) contador.textContent = `${clientes.length} clientes`;
    if (!tablaBody) return;

    tablaBody.innerHTML = clientes.length === 0 
      ? `<tr><td colspan="7" class="table-empty" style="text-align:center; padding: 20px;">No hay clientes en la base de datos.</td></tr>`
      : "";

    clientes.forEach((c, i) => {
      const esVip = c.segmento === 'vip';
      tablaBody.innerHTML += `
        <tr>
          <td style="color:#666;">#${c.id}</td>
          <td><span class="badge ${esVip ? 'badge-vip' : 'badge-std'}">${esVip ? '👑 VIP' : '👤 ESTÁNDAR'}</span></td>
          <td>${c.dni}</td>
          <td style="font-weight:bold; color:white;">${c.nombre}</td>
          <td>${c.edad} años</td>
          <td>${c.correo}</td>
          <td>
            <div style="display:flex; gap:8px;">
              <button style="background:var(--gold); color:black; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-weight:bold; font-size:11px;" onclick="abrirModalEdicion(${c.id})">Editar</button>
              <button style="background:#e05555; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:11px;" onclick="eliminarCliente(${c.id})">Eliminar</button>
            </div>
          </td>
        </tr>`;
    });
  } catch (err) {
    console.error("Error al obtener clientes:", err);
  }
}

async function renderQuejas() {
  const tablaQuejasBody = document.getElementById("tablaQuejasBody");
  const contadorQuejas = document.getElementById("contadorQuejas");
  
  try {
    const response = await fetch(`${API_URL}/quejas`);
    const quejas = await response.json();

    if (contadorQuejas) contadorQuejas.textContent = `${quejas.length} Incidencias`;
    if (!tablaQuejasBody) return;
    
    tablaQuejasBody.innerHTML = quejas.length === 0 
      ? `<tr><td colspan="5" class="table-empty" style="text-align:center; padding: 20px;">No hay quejas registradas.</td></tr>`
      : "";

    quejas.forEach((q) => {
      const fecha = new Date(q.fecha).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
      tablaQuejasBody.innerHTML += `
        <tr>
          <td style="font-size:11px; color:#888;">${fecha}</td>
          <td style="color:white;"><strong>${q.nombre}</strong></td>
          <td><span style="color:var(--gold); font-size:11px;">● ${q.tipo}</span></td>
          <td style="color:#bbb; font-size:12px; max-width: 300px;">${q.descripcion}</td>
          <td><button style="background:#e05555; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:11px;" onclick="eliminarQueja(${q.id})">Eliminar</button></td>
        </tr>`;
    });
  } catch (err) { console.log(err); }
}

// --- FUNCIONES CRUD DEL ADMINISTRADOR ---

async function eliminarCliente(id) {
  if (!confirm("¿Seguro que deseas eliminar a este cliente de forma permanente?")) return;
  try {
    const response = await fetch(`${API_URL}/clientes/${id}`, { method: 'DELETE' });
    if (response.ok) {
      renderTabla(); // Recargamos tabla
      if(typeof actualizarGraficos === "function") actualizarGraficos(); // Recargamos gráficos si la función existe
    }
  } catch (err) {
    alert("Hubo un error al intentar eliminar el cliente.");
  }
}

async function eliminarQueja(id) {
  if (!confirm("¿Deseas eliminar esta incidencia del buzón?")) return;
  try {
    const response = await fetch(`${API_URL}/quejas/${id}`, { method: 'DELETE' });
    if (response.ok) {
        renderQuejas();
        if(typeof actualizarGraficos === "function") actualizarGraficos();
    }
  } catch(err) {
    alert("Error al eliminar la queja.");
  }
}

// Lógica de Edición
let idClienteAEditar = null;

async function abrirModalEdicion(id) {
  try {
    // Primero, traemos a todos los clientes para buscar el que queremos editar
    const response = await fetch(`${API_URL}/clientes`);
    const clientes = await response.json();
    
    // Buscamos el cliente específico por su ID
    const cliente = clientes.find(c => c.id === id);
    if (!cliente) return alert("Cliente no encontrado");

    idClienteAEditar = cliente.id;
    document.getElementById("editNombre").value = cliente.nombre;
    document.getElementById("editEdad").value = cliente.edad;
    document.getElementById("editEmail").value = cliente.correo;
    // Si tienes campo teléfono en el modal, puedes agregarlo aquí
    document.getElementById("editSegmento").value = cliente.segmento || "estandar";
    
    document.getElementById("modalEditar").style.display = "flex";
  } catch (error) {
    console.error("Error al cargar datos del cliente", error);
  }
}

async function guardarCambios() {
  if (!idClienteAEditar) return;

  const datosActualizados = {
    nombre: document.getElementById("editNombre").value.trim(),
    edad: document.getElementById("editEdad").value,
    correo: document.getElementById("editEmail").value.trim(),
    // Aquí podrías capturar el teléfono si lo añadiste al modal
    telefono: "", 
    segmento: document.getElementById("editSegmento").value
  };

  try {
    const response = await fetch(`${API_URL}/clientes/${idClienteAEditar}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datosActualizados)
    });

    if (response.ok) {
      cerrarModal();
      renderTabla();
      if(typeof actualizarGraficos === "function") actualizarGraficos();
    } else {
      alert("Error al actualizar los datos en el servidor.");
    }
  } catch (err) {
    alert("Error de conexión al guardar cambios.");
  }
}

// --- AUXILIARES ---

function limpiarEstilos() {
  document.querySelectorAll("input").forEach(el => { el.style.border = ""; });
}

function cerrarModal() {
  const modal = document.getElementById("modalEditar");
  if(modal) modal.style.display = "none";
}

function cerrarSesion() {
  sessionStorage.clear();
  window.location.href = "login.html";
}