FASE 2 - AUTENTICACION. La que llevo aplazando desde la D-011.

Por que toca ya: la aplicacion esta publica en internet y cualquiera
con la URL puede entrar, crear y borrar. Hasta ahora daba igual
porque solo hay datos inventados. En cuanto entren los 40
trabajadores reales, con sus DNI y sus sueldos, deja de dar igual.

REGLA INNEGOCIABLE: los datos reales NO entran hasta que esto
funcione. Ver D-011.

Pasos:
1. models/Usuario.ts  → nombre, email, passwordHash, rol, activo
2. Auth.js (NextAuth v5) con proveedor de credenciales
3. bcrypt para las contraseñas. NUNCA en texto plano, NUNCA en un log
4. Script que crea los 4 usuarios (mi padre, su hermano, su cuñado
   y yo). No hay registro publico: son 4 personas concretas
5. Pagina /login
6. Middleware que protege todo menos /login
7. En el layout: nombre del usuario conectado y boton de salir
8. Bloquear /api/seed tambien por sesion, no solo por NODE_ENV

Aviso: es la fase mas frustrante del proyecto. Le pasa a todo el
mundo. Si a las 3 sesiones sigo bloqueado, pedir ayuda en vez de
insistir.

PENDIENTE DE PREGUNTAR A MI PADRE:
- ¿El IBAN hace falta en la aplicacion o lo tiene la gestoria? (D-008)
- ¿Cuantas obras activas suele haber a la vez?
- Los 5 huecos bloqueantes de ANALISIS-Y-REGLAS.md siguen sin
  respuesta y bloquean la FASE 4 (el parte diario), que es el
  corazon del proyecto. Insistir.