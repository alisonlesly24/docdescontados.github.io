function exportarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Resumen de Devengamiento", 20, 20);

  const resumenHTML = document.getElementById("contenidoModal").innerText;

  doc.setFontSize(12);
  doc.text(resumenHTML, 20, 30);

  doc.save("devengamiento_bisa.pdf");
}


function cerrarModal() {
  document.getElementById("modalResumen").style.display = "none";
}

function mostrarAsientos() {
  document.getElementById("contenidoAsientos").innerHTML = document.getElementById("asientos").innerHTML;
  document.getElementById("modalAsientos").style.display = "block";
}

function cerrarAsientos() {
  document.getElementById("modalAsientos").style.display = "none";
}

function calcularDiasMora(fechaVencimiento, fechaPago) {
  if (!fechaPago || fechaPago <= fechaVencimiento) return 0;
  const diferenciaMs = fechaPago - fechaVencimiento;
  return Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));
}

function obtenerFactorPenal(diasMora) {
  if (diasMora >= 91) return 0.45;
  if (diasMora >= 61) return 0.35;
  if (diasMora >= 31) return 0.25;
  if (diasMora >= 1) return 0.15;
  return 0;
}

function calcularInteresPenal(monto, tasaMora, factor, diasMora) {
  const tasaAjustada = tasaMora * factor;
  console.log(diasMora+"+++++++++++");
  
  return monto * tasaAjustada * ((diasMora) / 360);
}
function calcular() {
  const monto = parseFloat(document.getElementById("monto").value);
  const tasa = parseFloat(document.getElementById("tasa").value) / 100;
  const dias = parseInt(document.getElementById("dias").value);
//  const tasaMora = parseFloat(document.getElementById("tasaMora").value) / 100;
  const fechaInicio = new Date(document.getElementById("fechaRegistro").value);
  //const fechaPagoInput = document.getElementById("fechaPago").value;
  //const fechaPago = fechaPagoInput ? new Date(fechaPagoInput) : null;

  let fechaActual = new Date(fechaInicio);
  fechaActual.setDate(fechaActual.getDate() + 1);

    let f= new Date(fechaInicio);
  f.setDate(fechaActual.getDate());

  const fechaVencimiento = new Date(fechaInicio);
  fechaVencimiento.setDate(fechaInicio.getDate() + (dias+1) ); // ✅ ajuste correcto

  let totalInteres = 0;
  let totalDias = 0;
  let asientosHTML = "";

  let interesMes = 0;
  let diasMes = 0;
  let mesActual = fechaActual.getMonth();
  let añoActual = fechaActual.getFullYear();
  let primerMesProcesado = false;
    let bandera = false;
    let bandera2=false;
  let mensualHTML = "";

  let interesUltimoTramo = 0;
  let diasUltimoTramo = 0;

  for (let i = 1; i <= dias; i++) {
    const interesDiario = monto * tasa * (1 / 360);
    totalInteres += interesDiario;
    totalDias += 1;
    interesMes += interesDiario;
    diasMes += 1;

    fechaActual.setDate(fechaActual.getDate() + 1);
    const nuevoMes = fechaActual.getMonth();
    const nuevoAño = fechaActual.getFullYear();

    const esUltimoDia = i === dias;
    const cambioDeMes = nuevoMes !== mesActual || nuevoAño !== añoActual;

    if (cambioDeMes || esUltimoDia) {
      let etiqueta = "Mes completo";

      if (!primerMesProcesado && bandera==false) {
        diasMes -= 1;
        interesMes = monto * tasa * (diasMes / 360);
        etiqueta = "Primer mes";
       
        primerMesProcesado = true;
      }

      if (esUltimoDia) {
        console.log(diasMes+"-------------")
        interesMes= monto * tasa * ((diasMes+1) / 360);
        diasUltimoTramo = diasMes;
        interesUltimoTramo = interesMes;
        etiqueta = "Último día ordinario";
        bandera=true;
    

      }
 console.log(diasMes+"ssssss");
      const fechaAsiento = new Date(fechaActual);
      fechaAsiento.setDate(fechaActual.getDate() - 1);
    if(bandera!=true){
        mensualHTML += `
        <div class="asientos">
          <b>Fecha: ${fechaAsiento.toLocaleDateString()}</b><br>
        138.01.1  Productos devengados por cobrar vigentes .......... ${interesMes.toFixed(2)} (Debe)<br>
        513.03.1  Intereses sobre documentos descontados ....... ${interesMes.toFixed(2)} (Haber)<br>
          <i>${etiqueta} — Días devengados: ${diasMes}</i>
        </div>
      `;

      interesMes = 0;
      diasMes = 0;
      mesActual = nuevoMes;
      añoActual = nuevoAño;
    }
    
    

    }
  }

  const valorNeto = monto - totalInteres;

    // Mostrar resumen
  document.getElementById("contenidoModal").innerHTML = `
    <p><b>Monto Bs:</b> ${monto.toFixed(2)}</p>
    <p><b>Interés total ordinario:</b> ${totalInteres.toFixed(2)}</p>
    <p><b>Valor Neto:</b> ${valorNeto.toFixed(2)}</p>
    <p><b>Fecha de vencimiento:</b> ${fechaVencimiento.toLocaleDateString()}</p>
    <p><b>Días devengados ordinarios:</b> ${totalDias}</p>
  
  `;

  document.getElementById("modalResumen").style.display = "block";
 
  // Asiento inicial
  asientosHTML += `
    <div class="asientos">
      <b>Reconocimiento inicial (${f.toLocaleDateString()})</b><br>
      
      131.03.1.01           V/N Documentos Descontados Vigentes ..... ${monto.toFixed(2)} (Debe)<br>
      111.01                Billete Moneda Nacional ..................  ${valorNeto.toFixed(2)} (Haber)<br>
      131.03.1.02           Intereses Documentos Descontados Vigentes...... ${totalInteres.toFixed(2)} (Haber)<br>
      <i>Asiento inicial por el total del documento y sus intereses devengados</i>
    </div>
  `;

  // Asientos mensuales
  asientosHTML += mensualHTML;
      
      console.log(totalInteres);
        console.log(interesUltimoTramo);
   //----- diasMora = calcularDiasMora(fechaVencimiento, fechaPago);
  // Cancelación sin mora

  if (fechaVencimiento!=diasUltimoTramo) {
    const interesAcumuladoSinUltimo = totalInteres - interesUltimoTramo;
  
    asientosHTML += `
      <div class="asientos">
        <b>Cancelación al vencimiento (${fechaVencimiento.toLocaleDateString()})</b><br>
       111.01 Billetes moneda nacional ..... ${monto.toFixed(2)} (Debe)<br>
       131.03.1.02  Intereses documentos descontados cartera vigente ...... ${totalInteres.toFixed(2)} (Debe)<br>
       131.03.1.01  V/n Documentos descontados vigentes ..................... ${monto.toFixed(2)} (Haber)<br>
       138.01.1 productos devengados descontados por cobrar .......... ${interesAcumuladoSinUltimo.toFixed(2)} (Haber)<br>
       513.03.1 intereses sobre documentos descontados ..................... ${interesUltimoTramo.toFixed(2)} (Haber)<br>
        <i>Cancelación completa sin mora — documento pagado en fecha</i>
      </div>
    `;
  }
  


  // Flujo alternativo si hay mora


  document.getElementById("asientos").innerHTML = asientosHTML;
}