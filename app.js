document.addEventListener("DOMContentLoaded", () => {

  // =====================================================
  // AUXO - APP.JS
  // =====================================================

  const $ = (id) => document.getElementById(id);

  // =====================================================
  // DATOS
  // =====================================================

  let usuarios = JSON.parse(localStorage.getItem("auxoUsuarios")) || [];
  let usuarioActual = JSON.parse(localStorage.getItem("auxoUsuarioActual")) || null;

  let gastos = [];
  let finanzas = {
    ingreso: 0,
    gastos: 0,
    objetivo: ""
  };

  let meta = null;

  function cargarDatosUsuario() {
    if (!usuarioActual) return;

    gastos =
      JSON.parse(
        localStorage.getItem("auxoGastos_" + usuarioActual.id)
      ) || [];

    finanzas =
      JSON.parse(
        localStorage.getItem("auxoFinanzas_" + usuarioActual.id)
      ) || {
        ingreso: 0,
        gastos: 0,
        objetivo: ""
      };

    meta =
      JSON.parse(
        localStorage.getItem("auxoMeta_" + usuarioActual.id)
      ) || null;
  }

  function guardarGastos() {
    if (usuarioActual) {
      localStorage.setItem(
        "auxoGastos_" + usuarioActual.id,
        JSON.stringify(gastos)
      );
    }
  }

  function guardarFinanzas() {
    if (usuarioActual) {
      localStorage.setItem(
        "auxoFinanzas_" + usuarioActual.id,
        JSON.stringify(finanzas)
      );
    }
  }

  function guardarMeta() {
    if (usuarioActual) {
      localStorage.setItem(
        "auxoMeta_" + usuarioActual.id,
        JSON.stringify(meta)
      );
    }
  }

  // =====================================================
  // FORMATO DE DINERO
  // =====================================================

  function dinero(valor) {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(Number(valor) || 0);
  }

  // =====================================================
  // MENSAJES
  // =====================================================

  function mensaje(texto) {
    const toast = $("toast");

    if (!toast) return;

    toast.textContent = texto;
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  // =====================================================
  // LOGIN Y REGISTRO
  // =====================================================

  function mostrarLogin() {
    $("pantallaLogin")?.classList.remove("hidden");
    $("pantallaRegistro")?.classList.add("hidden");
    $("app")?.classList.add("hidden");
  }

  function mostrarRegistro() {
    $("pantallaLogin")?.classList.add("hidden");
    $("pantallaRegistro")?.classList.remove("hidden");
    $("app")?.classList.add("hidden");
  }

  function mostrarApp() {
    $("pantallaLogin")?.classList.add("hidden");
    $("pantallaRegistro")?.classList.add("hidden");
    $("app")?.classList.remove("hidden");

    cargarDatosUsuario();
    actualizarTodo();
    mostrarSeccion("dashboard");
  }

  // Mostrar registro
  $("btnMostrarRegistro")?.addEventListener("click", () => {
    mostrarRegistro();
  });

  // Volver al login
  $("btnVolverLogin")?.addEventListener("click", () => {
    mostrarLogin();
  });

  // =====================================================
  // CREAR CUENTA
  // =====================================================

  $("formRegistro")?.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = $("nombre").value.trim();
    const correo = $("correo").value.trim().toLowerCase();
    const contrasena = $("contrasena").value;

    if (!nombre || !correo || !contrasena) {
      mensaje("Completa todos los campos.");
      return;
    }

    const existe = usuarios.find(
      usuario => usuario.correo === correo
    );

    if (existe) {
      mensaje("Este correo ya está registrado.");
      return;
    }

    const nuevoUsuario = {
      id: Date.now(),
      nombre: nombre,
      correo: correo,
      contrasena: contrasena
    };

    usuarios.push(nuevoUsuario);

    localStorage.setItem(
      "auxoUsuarios",
      JSON.stringify(usuarios)
    );

    usuarioActual = {
      id: nuevoUsuario.id,
      nombre: nuevoUsuario.nombre,
      correo: nuevoUsuario.correo
    };

    localStorage.setItem(
      "auxoUsuarioActual",
      JSON.stringify(usuarioActual)
    );

    $("formRegistro").reset();

    mensaje("Cuenta creada correctamente.");

    mostrarApp();
  });

  // =====================================================
  // INICIAR SESIÓN
  // =====================================================

  $("formLogin")?.addEventListener("submit", (e) => {
    e.preventDefault();

    const correo = $("loginCorreo").value.trim().toLowerCase();
    const contrasena = $("loginContrasena").value;

    const usuario = usuarios.find(
      u =>
        u.correo === correo &&
        u.contrasena === contrasena
    );

    if (!usuario) {
      mensaje("Correo o contraseña incorrectos.");
      return;
    }

    usuarioActual = {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo
    };

    localStorage.setItem(
      "auxoUsuarioActual",
      JSON.stringify(usuarioActual)
    );

    $("formLogin").reset();

    mensaje("Bienvenido a AUXO.");

    mostrarApp();
  });

  // =====================================================
  // CERRAR SESIÓN
  // =====================================================

  $("btnCerrarSesion")?.addEventListener("click", () => {

    usuarioActual = null;

    localStorage.removeItem("auxoUsuarioActual");

    mostrarLogin();

    mensaje("Sesión cerrada.");
  });

  // =====================================================
  // NAVEGACIÓN
  // =====================================================

  function mostrarSeccion(nombre) {

    document.querySelectorAll(".section").forEach(seccion => {
      seccion.classList.add("hidden");
    });

    const seccion = $(nombre);

    if (seccion) {
      seccion.classList.remove("hidden");
    }

    document.querySelectorAll(".nav-btn").forEach(boton => {

      boton.classList.remove("active");

      if (boton.dataset.section === nombre) {
        boton.classList.add("active");
      }

    });
  }

  document.querySelectorAll(".nav-btn").forEach(boton => {

    boton.addEventListener("click", () => {

      mostrarSeccion(boton.dataset.section);

    });

  });

  $("btnDashboardGastos")?.addEventListener("click", () => {

    mostrarSeccion("gastos");

    setTimeout(() => {
      $("nombreGasto")?.focus();
    }, 100);

  });

  // =====================================================
  // GASTOS
  // =====================================================

  $("formGasto")?.addEventListener("submit", (e) => {

    e.preventDefault();

    const nombre = $("nombreGasto").value.trim();
    const categoria = $("categoriaGasto").value;
    const valor = Number($("valorGasto").value);

    if (!nombre || !categoria || valor <= 0) {
      mensaje("Completa correctamente el gasto.");
      return;
    }

    const nuevoGasto = {
      id: Date.now(),
      nombre: nombre,
      categoria: categoria,
      valor: valor,
      fecha: new Date().toLocaleDateString()
    };

    gastos.push(nuevoGasto);

    guardarGastos();

    $("formGasto").reset();

    actualizarTodo();

    mensaje("Gasto registrado correctamente.");
  });

  function mostrarGastos() {

    const lista = $("listaGastos");

    if (!lista) return;

    if (gastos.length === 0) {

      lista.innerHTML =
        '<div class="empty">No hay gastos registrados.</div>';

      return;
    }

    lista.innerHTML = "";

    gastos
      .slice()
      .reverse()
      .forEach(gasto => {

        const elemento = document.createElement("div");

        elemento.className = "list-item";

        elemento.innerHTML = `
          <div>
            <strong>${gasto.nombre}</strong>
            <small>${gasto.categoria}</small>
          </div>

          <div>
            <strong>${dinero(gasto.valor)}</strong>

            <button
              class="text-btn eliminar-gasto"
              data-id="${gasto.id}">
              Eliminar
            </button>
          </div>
        `;

        lista.appendChild(elemento);
      });

    document.querySelectorAll(".eliminar-gasto").forEach(boton => {

      boton.addEventListener("click", () => {

        const id = Number(boton.dataset.id);

        gastos = gastos.filter(
          gasto => gasto.id !== id
        );

        guardarGastos();

        actualizarTodo();

        mensaje("Gasto eliminado.");
      });

    });
  }

  // =====================================================
  // PERFIL FINANCIERO
  // =====================================================

  $("formFinanzas")?.addEventListener("submit", (e) => {

    e.preventDefault();

    finanzas.ingreso =
      Number($("ingreso").value) || 0;

    finanzas.gastos =
      Number($("gastos").value) || 0;

    finanzas.objetivo =
      $("objetivo").value;

    guardarFinanzas();

    actualizarTodo();

    mensaje("Información financiera guardada.");
  });

  // =====================================================
  // CALCULAR TOTALES
  // =====================================================

  function obtenerTotalGastos() {

    return gastos.reduce(
      (total, gasto) =>
        total + Number(gasto.valor),
      0
    );
  }

  function obtenerDisponible() {

    const totalGastos = obtenerTotalGastos();

    return Number(finanzas.ingreso) - totalGastos;
  }

  // =====================================================
  // ACTUALIZAR DASHBOARD
  // =====================================================

  function actualizarDashboard() {

    const totalGastos =
      obtenerTotalGastos();

    const disponible =
      obtenerDisponible();

    if ($("saludoNombre")) {
      $("saludoNombre").textContent =
        usuarioActual?.nombre || "Usuario";
    }

    if ($("dashboardIngreso")) {
      $("dashboardIngreso").textContent =
        dinero(finanzas.ingreso);
    }

    if ($("dashboardGastos")) {
      $("dashboardGastos").textContent =
        dinero(totalGastos);
    }

    if ($("dashboardDisponible")) {
      $("dashboardDisponible").textContent =
        dinero(disponible);
    }

    if ($("dashboardMeta")) {
      $("dashboardMeta").textContent =
        meta ? dinero(meta.objetivo) : "$0";
    }

    actualizarSalud();
    actualizarConsejo();
  }

  // =====================================================
  // ESTADO FINANCIERO
  // =====================================================

  function actualizarSalud() {

    const barra = $("barraSalud");
    const texto = $("textoSalud");

    if (!barra || !texto) return;

    const ingreso =
      Number(finanzas.ingreso);

    const gastos =
      obtenerTotalGastos();

    if (ingreso <= 0) {

      barra.style.width = "0%";

      texto.textContent =
        "Registra tu ingreso mensual para conocer tu estado financiero.";

      return;
    }

    const disponible =
      ingreso - gastos;

    let porcentaje =
      (disponible / ingreso) * 100;

    porcentaje =
      Math.max(0, Math.min(100, porcentaje));

    barra.style.width =
      porcentaje + "%";

    if (gastos > ingreso) {

      texto.textContent =
        "Tus gastos superan tus ingresos. Revisa tus gastos.";

    } else if (porcentaje >= 30) {

      texto.textContent =
        "Tu estado financiero es bueno. Tienes dinero disponible.";

    } else if (porcentaje >= 10) {

      texto.textContent =
        "Tu estado financiero es moderado. Intenta ahorrar un poco más.";

    } else {

      texto.textContent =
        "Tu presupuesto está ajustado. Revisa tus gastos.";
    }
  }

  // =====================================================
  // CONSEJO DE AUXO
  // =====================================================

  function actualizarConsejo() {

    const consejo =
      $("dashboardConsejo");

    const reporte =
      $("reporteConsejo");

    const ingreso =
      Number(finanzas.ingreso);

    const gastos =
      obtenerTotalGastos();

    let texto = "";

    if (ingreso <= 0) {

      texto =
        "Completa tu perfil financiero para recibir consejos personalizados.";

    } else if (gastos > ingreso) {

      texto =
        "Tus gastos son mayores que tus ingresos. Intenta reducir los gastos que no sean necesarios.";

    } else if (meta) {

      texto =
        `Tu meta "${meta.nombre}" tiene un avance de ${Math.round(
          (meta.ahorrado / meta.objetivo) * 100
        )}%.`;

    } else {

      texto =
        "Considera guardar una parte de tus ingresos para crear un fondo de ahorro.";
    }

    if (consejo) {
      consejo.textContent = texto;
    }

    if (reporte) {
      reporte.textContent = texto;
    }
  }

  // =====================================================
  // REPORTES
  // =====================================================

  function actualizarReportes() {

    const totalGastos =
      obtenerTotalGastos();

    const disponible =
      obtenerDisponible();

    if ($("reporteIngresos")) {
      $("reporteIngresos").textContent =
        dinero(finanzas.ingreso);
    }

    if ($("reporteGastos")) {
      $("reporteGastos").textContent =
        dinero(totalGastos);
    }

    if ($("reporteDisponible")) {
      $("reporteDisponible").textContent =
        dinero(disponible);
    }

    mostrarCategorias();
  }

  function mostrarCategorias() {

    const contenedor =
      $("listaCategorias");

    if (!contenedor) return;

    if (gastos.length === 0) {

      contenedor.innerHTML =
        '<div class="empty">No hay gastos para analizar.</div>';

      return;
    }

    const categorias = {};

    gastos.forEach(gasto => {

      if (!categorias[gasto.categoria]) {
        categorias[gasto.categoria] = 0;
      }

      categorias[gasto.categoria] +=
        Number(gasto.valor);
    });

    contenedor.innerHTML = "";

    const total =
      obtenerTotalGastos();

    Object.entries(categorias).forEach(
      ([categoria, valor]) => {

        const porcentaje =
          total > 0
            ? (valor / total) * 100
            : 0;

        contenedor.innerHTML += `

          <div class="category-row">

            <div class="category-head">
              <span>${categoria}</span>
              <strong>${dinero(valor)}</strong>
            </div>

            <div class="progress">
              <div
                style="width:${porcentaje}%">
              </div>
            </div>

            <small>
              ${Math.round(porcentaje)}%
              de tus gastos
            </small>

          </div>

        `;
      }
    );
  }

  // =====================================================
  // PERFIL
  // =====================================================

  function actualizarPerfil() {

    const totalGastos =
      obtenerTotalGastos();

    const disponible =
      obtenerDisponible();

    if ($("perfilNombre")) {
      $("perfilNombre").textContent =
        usuarioActual?.nombre || "—";
    }

    if ($("perfilCorreo")) {
      $("perfilCorreo").textContent =
        usuarioActual?.correo || "—";
    }

    if ($("perfilIngreso")) {
      $("perfilIngreso").textContent =
        dinero(finanzas.ingreso);
    }

    if ($("perfilGastos")) {
      $("perfilGastos").textContent =
        dinero(totalGastos);
    }

    if ($("perfilDisponible")) {
      $("perfilDisponible").textContent =
        dinero(disponible);
    }

    if ($("ingreso")) {
      $("ingreso").value =
        finanzas.ingreso || "";
    }

    if ($("gastos")) {
      $("gastos").value =
        finanzas.gastos || "";
    }

    if ($("objetivo")) {
      $("objetivo").value =
        finanzas.objetivo || "";
    }
  }

  // =====================================================
  // METAS
  // =====================================================

  $("btnNuevaMeta")?.addEventListener("click", () => {

    $("modalMeta")?.classList.remove("hidden");

    if (meta) {

      $("metaNombre").value =
        meta.nombre;

      $("metaObjetivo").value =
        meta.objetivo;

      $("metaAhorrado").value =
        meta.ahorrado;
    }
  });

  $("formMeta")?.addEventListener("submit", (e) => {

    e.preventDefault();

    const nombre =
      $("metaNombre").value.trim();

    const objetivo =
      Number($("metaObjetivo").value);

    const ahorrado =
      Number($("metaAhorrado").value);

    if (!nombre || objetivo <= 0) {

      mensaje("Completa correctamente la meta.");

      return;
    }

    meta = {
      nombre: nombre,
      objetivo: objetivo,
      ahorrado: Math.min(
        ahorrado,
        objetivo
      )
    };

    guardarMeta();

    cerrarModal("modalMeta");

    actualizarTodo();

    mensaje("Meta guardada.");
  });

  function mostrarMeta() {

    const contenedor =
      $("metaDashboard");

    if (!contenedor) return;

    if (!meta) {

      contenedor.className = "empty";

      contenedor.textContent =
        "No tienes una meta creada.";

      return;
    }

    const porcentaje =
      Math.min(
        100,
        Math.round(
          (meta.ahorrado / meta.objetivo) * 100
        )
      );

    contenedor.className = "";

    contenedor.innerHTML = `

      <div class="goal-box">

        <div class="panel-title">

          <div>
            <strong>${meta.nombre}</strong>

            <p>
              ${dinero(meta.ahorrado)}
              de
              ${dinero(meta.objetivo)}
            </p>
          </div>

          <strong>${porcentaje}%</strong>

        </div>

        <div class="progress">

          <div
            style="width:${porcentaje}%">
          </div>

        </div>

        <br>

        <button
          id="eliminarMeta"
          class="text-btn">
          Eliminar meta
        </button>

      </div>
    `;

    $("eliminarMeta")?.addEventListener(
      "click",
      () => {

        meta = null;

        guardarMeta();

        actualizarTodo();

        mensaje("Meta eliminada.");

      }
    );
  }

  // =====================================================
  // CALCULADORA
  // =====================================================

  $("btnCalcular")?.addEventListener(
    "click",
    () => {

      const a =
        Number($("calcA").value);

      const b =
        Number($("calcB").value);

      const operacion =
        $("calcOp").value;

      let resultado;

      if (isNaN(a) || isNaN(b)) {

        $("resultadoCalc").textContent =
          "Resultado: completa los valores.";

        return;
      }

      if (operacion === "+") {
        resultado = a + b;
      }

      if (operacion === "-") {
        resultado = a - b;
      }

      if (operacion === "*") {
        resultado = a * b;
      }

      if (operacion === "/") {

        if (b === 0) {

          $("resultadoCalc").textContent =
            "No se puede dividir entre cero.";

          return;
        }

        resultado = a / b;
      }

      if (operacion === "%") {
        resultado = (a * b) / 100;
      }

      $("resultadoCalc").textContent =
        "Resultado: " +
        Number(resultado.toFixed(2))
          .toLocaleString("es-CO");
    }
  );

  // =====================================================
  // ADMINISTRACIÓN
  // =====================================================

  const ejemplos = {

    ingresos:
      "Organiza tus ingresos y asigna primero el dinero necesario para tus gastos básicos.",

    gastos:
      "Clasifica tus gastos para identificar cuáles son necesarios y cuáles puedes reducir.",

    metas:
      "Divide una meta grande en pequeños objetivos mensuales para hacerla más fácil de alcanzar.",

    negocio:
      "Mantén separado el dinero personal del dinero de tu negocio."
  };

  document.querySelectorAll(".btnAdmin")
    .forEach(boton => {

      boton.addEventListener(
        "click",
        () => {

          const tema =
            boton.dataset.topic;

          mensaje(
            ejemplos[tema] ||
            "Consejo de AUXO."
          );

        }
      );

    });

  // =====================================================
  // CHAT DE AUXO
  // =====================================================

  $("btnPreguntar")?.addEventListener(
    "click",
    () => {

      $("modalChat")
        ?.classList.remove("hidden");

      setTimeout(() => {
        $("chatInput")?.focus();
      }, 100);

    }
  );

  $("formChat")?.addEventListener(
    "submit",
    (e) => {

      e.preventDefault();

      const input =
        $("chatInput");

      const pregunta =
        input.value.trim();

      if (!pregunta) return;

      agregarMensaje(
        pregunta,
        "user"
      );

      input.value = "";

      setTimeout(() => {

        agregarMensaje(
          respuestaAUXO(pregunta),
          "bot"
        );

      }, 400);

    }
  );

  function agregarMensaje(texto, tipo) {

    const mensajes =
      $("chatMessages");

    if (!mensajes) return;

    const div =
      document.createElement("div");

    div.className = tipo;

    div.textContent = texto;

    mensajes.appendChild(div);

    mensajes.scrollTop =
      mensajes.scrollHeight;
  }

  function respuestaAUXO(pregunta) {

    const texto =
      pregunta.toLowerCase();

    const totalGastos =
      obtenerTotalGastos();

    if (
      texto.includes("ahorro") ||
      texto.includes("ahorrar")
    ) {

      return "Intenta separar una parte de tus ingresos para el ahorro antes de realizar gastos no esenciales.";

    }

    if (
      texto.includes("gasto") ||
      texto.includes("gastos")
    ) {

      return `Actualmente tienes ${gastos.length} gastos registrados por un total de ${dinero(totalGastos)}.`;

    }

    if (
      texto.includes("meta")
    ) {

      if (!meta) {

        return "Todavía no tienes una meta de ahorro. Puedes crear una desde Inicio.";

      }

      const porcentaje =
        Math.round(
          (meta.ahorrado /
            meta.objetivo) *
          100
        );

      return `Tu meta "${meta.nombre}" tiene un avance del ${porcentaje}%.`;

    }

    if (
      texto.includes("presupuesto") ||
      texto.includes("dinero")
    ) {

      return `Tu ingreso registrado es ${dinero(finanzas.ingreso)} y tus gastos registrados son ${dinero(totalGastos)}.`;

    }

    return "Puedo ayudarte con ahorro, gastos, presupuesto y metas. ¿Qué quieres consultar?";

  }

  // =====================================================
  // MODALES
  // =====================================================

  function cerrarModal(id) {

    $(id)?.classList.add("hidden");

  }

  document.querySelectorAll(
    ".modal-close"
  ).forEach(boton => {

    boton.addEventListener(
      "click",
      () => {

        cerrarModal(
          boton.dataset.close
        );

      }
    );

  });

  document.querySelectorAll(
    ".modal"
  ).forEach(modal => {

    modal.addEventListener(
      "click",
      (e) => {

        if (e.target === modal) {
          modal.classList.add("hidden");
        }

      }
    );

  });

  document.addEventListener(
    "keydown",
    (e) => {

      if (e.key === "Escape") {

        document.querySelectorAll(
          ".modal"
        ).forEach(modal => {

          modal.classList.add("hidden");

        });

      }

    }
  );

  // =====================================================
  // ACTUALIZAR TODO
  // =====================================================

  function actualizarTodo() {

    if (!usuarioActual) return;

    cargarDatosUsuario();

    actualizarDashboard();
    actualizarReportes();
    actualizarPerfil();
    mostrarGastos();
    mostrarMeta();

  }

  // =====================================================
  // INICIO
  // =====================================================

  if (usuarioActual) {

    mostrarApp();

  } else {

    mostrarLogin();

  }

});
// =====================================================
// 🤖 AUXO - INTELIGENCIA ARTIFICIAL
// =====================================================

const btnPreguntarAUXO =
    document.querySelector(".btn-preguntar");

const auxoChat =
    document.querySelector(".auxo-chat");


// -----------------------------------------------------
// CREAR INTERFAZ DEL CHAT
// -----------------------------------------------------

if (auxoChat) {

    auxoChat.innerHTML = `

        <div class="chat-header">

            <span class="online-dot"></span>

            <strong>AUXO Asistente</strong>

            <span>×</span>

        </div>

        <div
            id="auxoMensajes"
            class="auxo-mensajes"
        >

            <div class="mensaje-auxo">

                Hola 💜 Soy AUXO.
                ¿En qué puedo ayudarte con tus finanzas?

            </div>

        </div>

        <div class="chat-input">

            <input
                type="text"
                id="auxoPregunta"
                placeholder="Escribe tu pregunta..."
            >

            <button
                id="btnEnviarAUXO"
                type="button"
            >
                ➤
            </button>

        </div>

        <small>

            AUXO puede cometer errores.
            Verifica la información importante.

        </small>

    `;

}


// -----------------------------------------------------
// ELEMENTOS DEL CHAT
// -----------------------------------------------------

const auxoPregunta =
    document.querySelector("#auxoPregunta");

const btnEnviarAUXO =
    document.querySelector("#btnEnviarAUXO");

const auxoMensajes =
    document.querySelector("#auxoMensajes");


// -----------------------------------------------------
// AGREGAR MENSAJE
// -----------------------------------------------------

function agregarMensaje(texto, tipo) {

    if (!auxoMensajes) return;

    const mensaje =
        document.createElement("div");

    mensaje.classList.add(
        tipo === "usuario"
            ? "mensaje-usuario"
            : "mensaje-auxo"
    );

    mensaje.textContent = texto;

    auxoMensajes.appendChild(mensaje);

    auxoMensajes.scrollTop =
        auxoMensajes.scrollHeight;

}


// -----------------------------------------------------
// ENVIAR PREGUNTA A LA IA
// -----------------------------------------------------

async function preguntarAUXO() {

    if (!auxoPregunta) return;

    const pregunta =
        auxoPregunta.value.trim();

    if (pregunta === "") {

        return;

    }


    // Mostrar pregunta del usuario

    agregarMensaje(
        pregunta,
        "usuario"
    );


    // Limpiar campo

    auxoPregunta.value = "";


    // Mensaje temporal

    agregarMensaje(
        "Estoy pensando... 💜",
        "auxo"
    );


    try {

        const respuesta =
            await fetch("/api/auxo", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    pregunta: pregunta

                })

            });


        const datos =
            await respuesta.json();


        // Eliminar "Estoy pensando..."

        const mensajes =
            document.querySelectorAll(
                ".mensaje-auxo"
            );

        if (mensajes.length > 1) {

            mensajes[
                mensajes.length - 1
            ].remove();

        }


        if (!respuesta.ok) {

            agregarMensaje(
                "Lo siento 😔 No pude responder en este momento.",
                "auxo"
            );

            return;

        }


        agregarMensaje(
            datos.respuesta,
            "auxo"
        );


    } catch (error) {

        console.error(
            "Error comunicando con AUXO:",
            error
        );


        const mensajes =
            document.querySelectorAll(
                ".mensaje-auxo"
            );

        if (mensajes.length > 1) {

            mensajes[
                mensajes.length - 1
            ].remove();

        }


        agregarMensaje(
            "No pude conectarme con AUXO. Verifica que el servidor esté funcionando.",
            "auxo"
        );

    }

}


// -----------------------------------------------------
// BOTÓN ENVIAR
// -----------------------------------------------------

if (btnEnviarAUXO) {

    btnEnviarAUXO.addEventListener(
        "click",
        preguntarAUXO
    );

}


// -----------------------------------------------------
// ENTER PARA ENVIAR
// -----------------------------------------------------

if (auxoPregunta) {

    auxoPregunta.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                event.preventDefault();

                preguntarAUXO();

            }

        }
    );

}


// -----------------------------------------------------
// BOTÓN "PREGUNTAR A AUXO"
// -----------------------------------------------------

if (btnPreguntarAUXO) {

    btnPreguntarAUXO.addEventListener(
        "click",
        function() {

            if (auxoPregunta) {

                auxoPregunta.focus();

            }

        }
    );

}


console.log(
    "🤖 AUXO IA preparada."
);