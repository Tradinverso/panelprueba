// Estrategia Liquidez: ya no forma parte de la formación, así que es un módulo
// opcional. No se borra nada: trades, backtests y resultados se quedan; lo que
// cambia es si se enseña y si cuenta en los resultados.
//
// Cualquier alumno puede encenderla o apagarla en Ajustes → Módulos (David,
// 5-dic-2026; antes los nuevos no tenían interruptor). La fecha de corte solo
// decide cómo viene DE SERIE:
//   · Antiguo  = alta ANTERIOR al día del paso a producción (LIQUIDEZ_CORTE).
//                Viene activada.
//   · Nuevo    = alta desde ese día. Viene desactivada.
//   · `profile.liquidez` (true / false) manda sobre la fecha: lo cambia el
//     propio alumno o el admin (Mis Alumnos).
//
// Sin fecha de corte (null), todos los alumnos actuales cuentan como antiguos.

// 'AAAA-MM-DD'. Se rellena el día que el cambio pase a producción.
export const LIQUIDEZ_CORTE = null;

// createdAt llega como Timestamp de Firestore, Date, número o texto.
function aMs(c) {
  if (c == null) return null;
  if (typeof c === 'number') return c;
  if (typeof c.seconds === 'number') return c.seconds * 1000;
  if (typeof c.toMillis === 'function') return c.toMillis();
  if (c instanceof Date) return c.getTime();
  const t = Date.parse(c);
  return isNaN(t) ? null : t;
}

// ¿Se dio de alta antes del corte? Un perfil sin fecha de alta es antiguo
// (los primeros alumnos no la tienen guardada).
export function esAntiguo(profile, corte = LIQUIDEZ_CORTE) {
  if (!corte) return true;
  const t = aMs(profile && profile.createdAt);
  if (t == null) return true;
  return t < Date.parse(corte + 'T00:00:00');
}

// ¿La tiene activa ahora mismo?
export function liquidezActivaDe(profile, corte = LIQUIDEZ_CORTE) {
  if (profile && profile.liquidez === true) return true;
  if (profile && profile.liquidez === false) return false;
  return esAntiguo(profile, corte);
}

// Trades de un alumno tal como él los ve en sus resultados: sin Liquidez si la
// tiene desactivada. Para Mis Alumnos y Stats grupales.
export function tradesSegunLiquidez(trades, profile, corte = LIQUIDEZ_CORTE) {
  const lista = trades || [];
  return liquidezActivaDe(profile, corte) ? lista : lista.filter(t => t.sheet !== 'LIQUIDEZ');
}
