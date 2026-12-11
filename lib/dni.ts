/* ============================================================
   VALIDACION DE DNI Y NIE

   El ultimo caracter es una letra de control que se calcula a
   partir del numero: se divide entre 23 y el resto indica la
   posicion en una tabla fija de letras. Por eso se puede
   comprobar sin consultar nada externo.

   DNI: 8 digitos + letra        12345678Z
   NIE: X/Y/Z + 7 digitos + letra  X7853486K

   En el NIE la letra inicial se sustituye por un numero
   (X→0, Y→1, Z→2) y a partir de ahi el calculo es identico.
   ============================================================ */

const LETRAS = 'TRWAGMYFPDXBNJZSQVHLCKE';

export function esDniValido(valor: string): boolean {
  const limpio = valor.trim().toUpperCase().replace(/[\s-]/g, '');

  if (!/^[XYZ]?\d{7,8}[A-Z]$/.test(limpio)) return false;

  const numero = limpio
    .slice(0, -1)
    .replace(/^X/, '0')
    .replace(/^Y/, '1')
    .replace(/^Z/, '2');

  // Descarta los casos que el patron deja pasar: 7 digitos sin
  // prefijo, u 8 digitos con prefijo.
  if (numero.length !== 8) return false;

  return LETRAS[Number(numero) % 23] === limpio.slice(-1);
}

// Deja el DNI en su forma canonica para guardarlo.
export function normalizarDni(valor: string): string {
  return valor.trim().toUpperCase().replace(/[\s-]/g, '');
}