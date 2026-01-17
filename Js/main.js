$(document).ready(function () {
  // --- INICIALIZACIÓN ---
  if (localStorage.getItem('saldo') === null) {
    localStorage.setItem('saldo', '100000');
    localStorage.setItem('userName', 'Usuario');
    localStorage.setItem(
      'movimientos',
      JSON.stringify([
        {
          fecha: new Date().toLocaleDateString(),
          desc: 'Carga inicial de cuenta',
          monto: 100000,
          tipo: 'ingreso',
        },
      ])
    );
  }

  // Carga nombre de usuario
  if ($('#nombreUsuario').length) {
    $('#nombreUsuario').text(localStorage.getItem('userName'));
  }

  actualizarInterfaz();

  // --- Logica de Registro  de usuarios ---
  $('#registroForm').on('submit', function (e) {
    e.preventDefault();
    const nombre = $('#regNombre').val();
    const email = $('#regEmail').val();
    const pass = $('#regPassword').val();

    localStorage.setItem('userEmail', email);
    localStorage.setItem('userPass', pass);
    localStorage.setItem('userName', nombre);

    alert('Registro exitoso. Ahora puedes iniciar sesión.');
    window.location.href = 'login.html';
  });

  // --- Logica de recuperar usuario    ---

  $('#recuperarForm').on('submit', function (e) {
    e.preventDefault();
    alert('Se han enviado instrucciones a su correo.');
    window.location.href = 'login.html';
  });

  // --- Logica de Ingreso ---
  $('#loginForm').on('submit', function (e) {
    e.preventDefault();
    const emailIngresado = $('#email').val();
    const passIngresada = $('#password').val();

    const emailRegistrado = localStorage.getItem('userEmail');
    const passRegistrada = localStorage.getItem('userPass');
    //VErificacion
    if (
      (emailIngresado === 'usuario@alkewallet.com' && passIngresada === '123456') ||
      (emailIngresado === emailRegistrado && passIngresada === passRegistrada)
    ) {
      window.location.href = 'menu.html';
    } else {
      $('#loginAlert').html(`
        <div class="alert alert-danger">Credenciales incorrectas. Intenta de nuevo.</div>
      `);
    }
  });

  // --- Logica de Depositos ---
  $('#formDeposito').on('submit', function (e) {
    e.preventDefault();

    const monto = parseInt($('#monto').val());
    const metodo = $('#metodo').val();

    if (monto > 0) {
      let saldoActual = parseInt(localStorage.getItem('saldo')) || 0;
      const nuevoSaldo = saldoActual + monto;
      localStorage.setItem('saldo', nuevoSaldo.toString());

      const descripcion = `Depósito vía ${metodo.charAt(0).toUpperCase() + metodo.slice(1)}`;
      registrarMovimiento(descripcion, monto, 'ingreso');

      alert(`¡Depósito exitoso! Has cargado ${formatoCLP(monto)} a tu cuenta.`);
      window.location.href = 'menu.html';
    } else {
      alert('Por favor, ingresa un monto válido mayor a 0.');
    }
  });

  // ---Logica de transferencias ---
  $('#formTransferencia').on('submit', function (e) {
    e.preventDefault();

    const monto = parseInt($('#montoEnviar').val());
    const destinatario = $('#contactoSeleccionado').val();
    let saldoActual = parseInt(localStorage.getItem('saldo'));
    // Verificacion fondos suficientes
    if (monto > saldoActual) {
      alert('Error: Fondos insuficientes para realizar esta operación.');
      return;
    }

    if (monto > 0) {
      const nuevoSaldo = saldoActual - monto;
      localStorage.setItem('saldo', nuevoSaldo.toString());

      registrarMovimiento(`Transferencia a: ${destinatario}`, monto, 'egreso');

      alert(`¡Transferencia de ${formatoCLP(monto)} a ${destinatario} exitosa!`);
      window.location.href = 'menu.html';
    }
  });

  // Registra un movimiento en el historial
  function registrarMovimiento(descripcion, monto, tipo) {
    let movimientos = JSON.parse(localStorage.getItem('movimientos')) || [];
    movimientos.unshift({
      fecha:
        new Date().toLocaleDateString() +
        ' ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      desc: descripcion,
      monto: monto,
      tipo: tipo,
    });
    localStorage.setItem('movimientos', JSON.stringify(movimientos));
  }
  // Formato moneda Chile
  function formatoCLP(numero) {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
    }).format(numero);
  }
  // Actualiza interfaz con saldo y movimientos
  function actualizarInterfaz() {
    const saldo = localStorage.getItem('saldo');

    // actualiza saldo en menu.html y otras páginas que usan id="saldoActual"
    if ($('#saldoActual').length) {
      $('#saldoActual').text(formatoCLP(saldo));
    }

    // agregado por si se usa id="saldo" (falta de tiempo)
    if ($('#saldo').length) {
      $('#saldo').text(formatoCLP(saldo));
    }

    const movimientos = JSON.parse(localStorage.getItem('movimientos'));
    const tabla = $('#listaTransacciones');

    // Actualiza historial de transacciones
    if (tabla.length && movimientos) {
      tabla.empty();
      movimientos.forEach((m) => {
        const colorClase = m.tipo === 'ingreso' ? 'text-success' : 'text-danger';
        const signo = m.tipo === 'ingreso' ? '+' : '-';

        if (tabla.is('tbody')) {
          tabla.append(`
            <tr>
              <td>${m.fecha}</td>
              <td>${m.desc}</td>
              <td class="text-end fw-bold ${colorClase}">${signo}${formatoCLP(m.monto)}</td>
            </tr>
          `);
        } else {
          tabla.append(`
            <article class="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
              <div>
                <p class="mb-0 fw-semibold small">${m.desc}</p>
                <small class="text-muted">${m.fecha}</small>
              </div>
              <span class="${colorClase} fw-bold">${signo}${formatoCLP(m.monto)}</span>
            </article>
          `);
        }
      });
    }
  }
});
