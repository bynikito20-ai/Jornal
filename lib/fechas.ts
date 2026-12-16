/* ============================================================
   FECHAS
   Recordatorio (D-004): las fechas se GUARDAN como texto
   'YYYY-MM-DD' y se MUESTRAN como 'DD/MM/AAAA'.
   ============================================================ */

// El dia de hoy en España, en formato de almacenamiento.
// No usar toISOString(): trabaja en UTC y entre las 00:00 y las
// 01:00 o 02:00 (segun invierno o verano) devuelve el dia anterior.
export function hoyISO(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' })
    .format(new Date());
}

// '2026-03-15' → '15/03/2026'
export function aFechaEspanola(iso: string): string {
  if (!iso) return '';
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
}