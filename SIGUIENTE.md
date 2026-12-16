FASE 3 (ultimo tramo) - CRUD de obras.

Mismo patron que trabajadores, pero mas simple (no hay DNI ni
referencias a otros modelos, salvo quiza la empresa):
1. models/Obra.ts: codigo, nombre, cliente, direccion, estado,
   fechaInicio, fechaFin
2. Añadir obras al seed
3. /obras con el listado
4. /obras/nuevo y /obras/[id]
5. Finalizar obra (estado: 'finalizada') en vez de borrar

PENDIENTE DE PREGUNTAR A MI PADRE (bloquea el modelo de Obra):
- ¿Las obras pertenecen a una sociedad concreta? (D-012)
- ¿Cuantas obras activas suele haber a la vez?

Despues de obras: FASE 2, autenticacion. Y recordar D-011: los 40
trabajadores reales NO entran hasta que el login funcione.