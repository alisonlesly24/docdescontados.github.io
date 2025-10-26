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
  return monto * tasaAjustada * (1 / 360); // penal solo por 1 día
}

function esUltimoDiaDelMes(fecha) {
  const siguienteDia = new Date(fecha);
  siguienteDia.setDate(fecha.getDate() + 1);
  return siguienteDia.getDate() === 1;
}
function esUltimoDiaEspecial(fechaActual, fechaPago) {
  const siguienteDia = new Date(fechaActual);
  siguienteDia.setDate(fechaActual.getDate() + 1);
  const esFinDeMes = siguienteDia.getDate() === 1;

  const fechaUltimoVencido = new Date(fechaPago);
  fechaUltimoVencido.setDate(fechaPago.getDate() - 1);
  const esUltimoDiaVencido = fechaActual.toDateString() === fechaUltimoVencido.toDateString();

  return esFinDeMes || esUltimoDiaVencido;
}


function calcular() {
  const monto = parseFloat(document.getElementById("monto").value);
  const tasa = parseFloat(document.getElementById("tasa").value) / 100;
  const dias = parseInt(document.getElementById("dias").value);
  const tasaMora = parseFloat(document.getElementById("tasaMora").value) / 100;
  const fechaInicio = new Date(document.getElementById("fechaRegistro").value);
  const fechaPagoInput = document.getElementById("fechaPago").value;
  const fechaPago = fechaPagoInput ? new Date(fechaPagoInput) : null;

  const fechaReconocimiento = new Date(fechaInicio);
  fechaReconocimiento.setDate(fechaInicio.getDate() + 1);

  

  const fechaVencimiento = new Date(fechaInicio);
  fechaVencimiento.setDate(fechaInicio.getDate() + dias+1);

  const diasMora = calcularDiasMora(fechaVencimiento, fechaPago)+1;
  const factorPenal = obtenerFactorPenal(diasMora);
  const interesPenal = calcularInteresPenal(monto, tasaMora, factorPenal, diasMora);

  let asientosHTML = "";
let bandera=true;
let bandera1=false;
let sumainteres=0;
let diasmorasientra=0;

  // Asiento inicial
  const interesTotal = monto * tasa * ((dias) / 360);
  const valorNeto = monto - interesTotal;

  asientosHTML += `
    <div class="asientos">
      <b>Reconocimiento inicial (${fechaReconocimiento.toLocaleDateString()})</b><br>
    131.03.1.01  V/N Documentos Descontados Vigentes ..... ${monto.toFixed(2)} (Debe)<br>
    111.01       Billete Moneda Nacional .......................... ${valorNeto.toFixed(2)} (Haber)<br>
    131.03.1.2   Intereses Documentos Descontados Vigentes...... ${interesTotal.toFixed(2)} (Haber)<br>
      <i>Asiento inicial por el total del documento y sus intereses devengados</i>
    </div>
  `;

  // Devengamiento ordinario
  let fechaDevengo = new Date(fechaReconocimiento);
  let diasMes = 0;
  let interesMes = 0;
      let interestoi=0;
fechaDevengo.setDate(fechaDevengo.getDate()+1);
  while (fechaDevengo <= fechaVencimiento) {
    const interesDiario = monto * tasa * (1 / 360);
    interesMes += interesDiario;
    diasMes += 1;

    const esFinDeMes = esUltimoDiaDelMes(fechaDevengo);
    const esFechaDeVencimiento = fechaDevengo.toDateString() === fechaVencimiento.toDateString();

    if (esFinDeMes || esFechaDeVencimiento) {
      asientosHTML += `
        <div class="asientos">
          <b>Fecha: ${fechaDevengo.toLocaleDateString()}</b><br>
        138.01.1  Productos devengados por cobrar vigentes .......... ${interesMes.toFixed(2)} (Debe)<br>
        513.03.1  Intereses sobre documentos descontados ................... ${interesMes.toFixed(2)} (Haber)<br>
          <i>Devengamiento por ${esFinDeMes ? "fin de mes" : "vencimiento"} — Días: ${diasMes}</i>
        </div>
      `;
      interesMes = 0;
      diasMes = 0;
      
    }
   

    fechaDevengo.setDate(fechaDevengo.getDate()+1);
  }
    // Reclasificación si hay mora
  if (diasMora > 0) {
     const fechaA=new Date(fechaInicio);
     fechaA.setDate(fechaInicio.getDate() + dias+2)

    asientosHTML += `
      <div class="asientos">
        <b>Reclasificación a cartera vencida (${fechaA.toLocaleDateString()})</b><br>
       133.03.1.01  V/N Documentos descontados cartera vencida .......... ${monto.toFixed(2)} (Debe)<br>
       131.03.1.02  Intereses documentos decontados vigentes .......... ${interesTotal.toFixed(2)} (Debe)<br>
       138.03.1 Productos devengados por cobrar cartera vencida .......... ${interesTotal.toFixed(2)} (Debe)<br>
       131.03.1   v/N Documentos descontados vigentes  .............................. ${monto.toFixed(2)} (Haber)<br>
       133.03.1.02  Intereses documentos decontados cartera vencida .......... ${interesTotal.toFixed(2)} (Haber)<br>
       138.01.1  Productos devengados por cobrar cartera vigente ............. ${interesTotal.toFixed(2)} (Haber)<br>
        <i>Documento no pagado en fecha — pasa a cartera vencida</i>
      </div>
         
    `; 
    bandera1=true;
    sumainteres=sumainteres+interesTotal;

    // Devengamiento vencido
    let fechaDevengoVencido = new Date(fechaVencimiento);
    fechaDevengoVencido.setDate(fechaVencimiento.getDate() + 1); // empieza el día después del vencimiento

    const fechaFinVencido = new Date(fechaPago);
    fechaFinVencido.setDate(fechaPago.getDate()+1); // termina el día antes del pago

    let diasVencidoMes = 0;
    let interesVencidoMes = 0;


    while (fechaDevengoVencido <= fechaFinVencido) {
  
      const interesDiario = monto * tasa * (1 / 360);
      interesVencidoMes += interesDiario;
      diasVencidoMes += 1;
            console.log(interesVencidoMes);
      const esFinDeMes = esUltimoDiaDelMes(fechaDevengoVencido);
      const esUltimoDiaDeVencido = fechaDevengoVencido.toDateString() === fechaFinVencido.toDateString();
 
            console.log(esFinDeMes+"Ddddddddddd");
      if (esUltimoDiaEspecial(fechaDevengoVencido, fechaPago) && (esFinDeMes==true)) {
       
         console.log("++++++++++++++");
        asientosHTML += `
          <div class="asientos">
            <b>Fecha: ${fechaDevengoVencido.toLocaleDateString()}</b><br>
          138.03.1  Productos devengados por cobrar vencidos .......... ${interesVencidoMes.toFixed(2)} (Debe)<br>
          515.01  Intereses sobre documentos vencidos ....... ${interesVencidoMes.toFixed(2)} (Haber)<br>
            <i>Devengamiento vencido por ${esFinDeMes ? "fin de mes" : "último día de mora"} — Días: ${diasVencidoMes}</i>
          </div>
        `;
        
        bandera1=false;
        sumainteres=sumainteres+interesVencidoMes;
        interesVencidoMes = 0;
        diasVencidoMes = 0;
        diasmorasientra=diasMora-1;
      
    }
    else if(fechaDevengo == fechaFinVencido){
        console.log("-----------------------");
      asientosHTML += `
          <div class="asientos">
            <b>Fecha: ${fechaDevengoVencido.toLocaleDateString()}</b><br>
           138.03.1 Productos devengados por cobrar vencidos .......... ${interesVencidoMes.toFixed(2)} (Debe)<br>
           515.01   Intereses sobre documentos vencidos .................. ${interesVencidoMes.toFixed(2)} (Haber)<br>
            <i>Devengamiento vencido por ${esFinDeMes ? "fin de mes" : "último día de mora"} — Días: ${diasVencidoMes}</i>
          </div>
        `;
        interesVencidoMes = 0;
        diasVencidoMes = 0;
          
    }
      interestoi+=interesVencidoMes;

      fechaDevengoVencido.setDate(fechaDevengoVencido.getDate() + 1);
    }
  }
  if(bandera1!=false){
    diasmorasientra=diasMora;
  }
 
    // Penalidad (solo si hay mora)
  if (diasMora > 0) {
    const fechaPenal = new Date(fechaPago);
    const interesPenal = monto * (tasaMora * factorPenal) * (diasMora / 360);
    let a=monto*tasa*diasmorasientra/360;
    fechaPenal.setDate(fechaPenal.getDate()+1);
    let b=monto+sumainteres+a+interesPenal-interesTotal;
    asientosHTML += `
      <div class="asientos">
        <b>Interés penal acumulado (${fechaPenal.toLocaleDateString()})</b><br>
       111.01  Billetes moneda nacional  .......... ${b.toFixed(2)} (Debe)<br>
       133.03.1.02 Intereses documentos decontados cartera vencida ...... ${interesTotal.toFixed(2)} (Debe)<br>
       133.03.1.01 V/N Documentos descontados cartera vencida ........ ${monto.toFixed(2)} (Haber)<br>
       138.03.1 Productos devengados por cobrar cartera vencida ............ ${sumainteres.toFixed(2)} (Haber)<br>
       515.01   Intereses sobre documentos vencidos .................................. ${a.toFixed(2)} (Haber)<br>
       514.99  Interés Penal  ................................................. ${interesPenal.toFixed(2)} (Haber)<br>
  
         
        <i>  de penalidad con factor ${factorPenal} aplicado a tasa ${(tasaMora * 100).toFixed(2)}%</i>
      </div>
    `;
  }
    // Mostrar resumen contable

  document.getElementById("contenidoModal").innerHTML = `
    <p><b>Monto:</b> ${monto.toFixed(2)}</p>
    <p><b>Interés total ordinario:</b> ${(monto * tasa * (dias / 360)).toFixed(2)}</p>
    <p><b>Valor Neto:</b> ${valorNeto.toFixed(2)}</p>
    <p><b>Fecha de vencimiento:</b> ${fechaVencimiento.toLocaleDateString()}</p>
    ${diasMora > 0 ? `<p><b>Días de mora:</b> ${diasMora}</p>` : ""}
    ${diasMora > 0 ? `<p><b>Interés penal:</b> ${(monto * (tasaMora * factorPenal) * (diasMora / 360)).toFixed(2)}</p>` : ""}
  `;
  document.getElementById("modalResumen").style.display = "block";

  // Mostrar todos los asientos contables
  document.getElementById("asientos").innerHTML = asientosHTML;
}