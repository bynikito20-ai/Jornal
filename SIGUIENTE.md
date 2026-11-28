FASE 3 (continuacion) - Validacion y errores en el alta.

1. Envolver Trabajador.create en try/catch
2. Detectar el duplicado de DNI (codigo 11000) y devolver un mensaje
   entendible, no la pantalla de error de Next
3. Mostrar el mensaje en el formulario sin perder lo ya escrito
4. Validar el DNI con una expresion regular antes de guardar

Luego: edicion, baja logica (activo: false) y CRUD de obras.

Ojo: redirect() funciona lanzando una excepcion internamente, asi
que NO puede ir dentro del try. Va despues del catch.