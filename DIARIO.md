# DIARIO.md

Cuaderno de bitácora del proyecto. Una entrada por sesión de trabajo.

**Para qué sirve.** Para ver que avanzas cuando trabajas a ratos sueltos y parece que no. Para acordarte de por qué hiciste algo. Y, cuando busques trabajo, para poder contar este proyecto con fechas y detalles reales en vez de "hice una app de control horario".

**Cómo se usa.** Dos minutos al final de cada sesión, antes de cerrar el portátil. No lo dejes para el día siguiente: los matices se pierden.


---

## 2026-12-16 · miercoles (continuacion) · ~2 h

**Hecho**
- models/Obra.ts: codigo, nombre, empresaId, cliente, direccion,
  estado, fechaInicio, fechaFin, notas.
- Confirmado con mi padre que cada obra pertenece a una de las dos
  sociedades → empresaId obligatorio. Cierra la D-012.
- Obras añadidas al seed (3, repartidas entre las dos empresas y
  una ya finalizada, para tener algo que filtrar).
- CRUD completo de obras: listado con filtro por estado, alta,
  edicion, finalizar y reabrir.
- Barra de navegacion en layout.tsx.
- Arreglado lang="en" → "es" y el title "Create Next App" → "Jornal".

**Aprendido**
- enum en el schema limita un campo a una lista de valores fijos.
  Mejor que un booleano cuando el ciclo de vida puede crecer: la
  obra puede llegar a tener mas estados, el trabajador no.
- {condicion && <algo/>} en JSX pinta solo si se cumple. Lo use
  para la columna Fin, que solo tiene sentido en las finalizadas.
- layout.tsx envuelve TODAS las paginas. Lo que pongas ahi sale en
  todas sin repetirlo.
- lang del html no es decorativo: afecta al corrector, a la
  traduccion automatica y a como pronuncian los lectores de pantalla.

**Observacion**
Las obras me han costado la mitad que los trabajadores. Mismo patron:
modelo → seed → acciones → formulario → listado → [id]. Ya no estoy
improvisando cada pantalla.

**FASE 3 CERRADA** · Verificada con la lista completa de pruebas,
incluidos los casos de error, en local y en produccion.

## 2026-12-16 · miercoles · ~3 h

**Hecho**
- Accion actualizarTrabajador, con la lectura y validacion sacadas
  a leerFormulario() para no duplicarlas con crear.
- Formulario generalizado: el mismo sirve para crear y para editar,
  recibiendo la accion y los valores iniciales como props.
- Ruta dinamica /trabajadores/[id] con la pagina de edicion.
- Enlace Editar en el listado.
- Baja logica (activo:false + fechaBaja) y reactivar.
- Filtro ?baja=1 para ver los dados de baja.
- lib/fechas.ts con hoyISO() y aFechaEspanola().

**Aprendido**
- findByIdAndUpdate NO valida si no le pasas runValidators:true.
  create() si valida. Trampa gorda de Mongoose.
- Las uniones discriminadas ({ok:true,...} | {ok:false,...}) son la
  forma limpia de devolver "bien o mal" en TypeScript. Con
  'error' in objeto TS no se fia.
- Carpeta [id] = ruta dinamica. Lo concreto (nuevo/) gana a lo
  generico ([id]/).
- params y searchParams llegan como PROMESA en Next 15+.
- toISOString() usa UTC: entre las 00:00 y las 01:00 en España
  devuelve el dia anterior. Usar Intl con timeZone explicito.
- Un <form> no puede ir dentro de otro.

**Atascado en**
- Pagina en blanco al probar el 404. No era el 404: estaba entrando
  por la IP de red (192.168.56.1) en vez de localhost, y Next
  bloquea los recursos de desarrollo entre origenes distintos.
  La terminal lo decia en el primer aviso. LEER LA TERMINAL ENTERA,
  no solo las ultimas lineas.


## 2026-11-28 · sabado · ~3 h

**Hecho**
- Formulario de alta en /trabajadores/nuevo con desplegables de
  cargo y empresa leidos de la base de datos.
- Server Action crearTrabajador en app/trabajadores/acciones.ts.
- Primer trabajador dado de alta desde la web.

**Aprendido**
- route.ts devuelve datos (API), page.tsx devuelve pagina. El nombre
  de la funcion ES el verbo HTTP: GET, POST...
- htmlFor/id unen etiqueta y campo (accesibilidad). El `name` es el
  que viaja al servidor.
- Un <form> sin action hace un GET y mete los datos en la URL.
- .lean() devuelve objetos planos sin las herramientas de Mongoose.
- Las clases raras del HTML son Tailwind: m=margin, p=padding,
  x=horizontal, y el numero son pixeles/4.
- Cambiar un SCHEMA exige reiniciar npm run dev. El patron
  mongoose.models.X reutiliza el modelo viejo de memoria.
- Cambiar el modelo NO cambia los documentos ya guardados. Mongo no
  tiene estructura fija: los documentos viejos conservan los campos
  antiguos.

**Atascado en**
- Desplegable de empresas vacio, casi una hora. Eran dos cosas a la
  vez: el campo activo/activa descuadrado entre modelo, seed y
  consulta, y el servidor sin reiniciar tras cambiar el schema.
- Lo resolvi con console.log de Empresa.find({}) para ver que habia
  REALMENTE guardado. Eso descarto la mitad de las hipotesis.
  TECNICA A RECORDAR: antes de tocar nada, averiguar que hay de verdad.

## 2026-11-25 · miércoles · ~3 h

**Hecho**
- Modelos: Empresa, Cargo, Tarifa y Trabajador.
- Descubierto que hay DOS sociedades (una en extincion). Añadido
  empresaId al trabajador. Ver D-012.
- Seed con datos inventados: 2 empresas, 4 cargos, 4 tarifas,
  5 trabajadores.
- Pagina /trabajadores leyendo de Atlas con populate de cargo y empresa.
- **Circuito completo cerrado**: base de datos → modelo → servidor →
  navegador, en local y en produccion.

**Aprendido**
- cargoId guarda una referencia (como una clave foranea), no el cargo
  entero. populate() lo resuelve al leer.
- El _id lo pone MongoDB solo, no se declara en el schema.
- El precio no va en Cargo sino en Tarifa con vigencia, o los informes
  antiguos se reescribirian al subir un sueldo.
- Las fechas se guardan YYYY-MM-DD y se muestran DD/MM/YYYY. Con otro
  formato de guardado, el filtro por mes del informe devolveria basura.
- "Cannot find module" casi siempre es el servidor de TypeScript
  desactualizado: Ctrl+Shift+P → Restart TS Server.
- En el App Router la carpeta es la URL y el archivo DEBE llamarse
  page.tsx (o route.ts para endpoints).

## 2026-11-23 · Lunes · ~2 h

**Hecho**
- Cuenta de MongoDB Atlas creada. Cluster gratuito M0 `jornal` en AWS, región París.
- Usuario de base de datos creado y contraseña rotada (la primera se me coló en una captura).
- Acceso de red abierto a `0.0.0.0/0` — necesario porque Vercel usa IPs dinámicas.
- `mongoose` instalado.
- `lib/mongodb.ts` con la conexión cacheada en el objeto global.
- `app/api/ping/route.ts` para comprobar la conexión.
- **Primera conexión correcta a Atlas**: `{"ok":true,"estado":1,"baseDeDatos":"jornal"}`.
- aplicación jornal-beta-kohl.vercel.app --> Es la direccion publica de mi app.

**Aprendido**
- La contraseña de Atlas solo se ve una vez. Si no la copias, toca generar otra.
- La cadena de conexión no trae el nombre de la base de datos: hay que escribirlo después de la última barra. Sin él se conecta a `test`.
- Los cambios en `.env.local` no se recargan solos — hay que parar y relanzar `npm run dev`.
- En serverless hay que cachear la conexión o se abre una nueva en cada petición.


---

## 2026-09-21 · lunes · ~2 h

**Hecho**
- Proyecto Next.js creado con TypeScript, App Router y Tailwind.
- Reorganizada la estructura: el proyecto estaba anidado en `my-app` dentro del repositorio. Todo subido a la raíz.
- Los cuatro documentos de la Fase 0 metidos en el repositorio.
- Repositorio en GitHub, todo subido.
- Cuenta de Vercel (plan Hobby) y **2FA activado**.
- **Primer despliegue en producción.**

**Aprendido**
- `git status` con rutas `../` significa que el repositorio está en una carpeta de más arriba.
- Git detecta los movimientos de archivos solo si haces `git add -A` antes de mirar: pasan de `deleted` a `renamed`.
- Windows no deja borrar una carpeta si VS Code la tiene abierta.
- El secreto del 2FA no debe salir en una captura.

---

## 2026-08-19 · martes · ~3 h

**Hecho**
- Respuestas de mi padre y los otros dos jefes al cuestionario.
- Análisis completo: 22 reglas de negocio numeradas, 2 contradicciones y 11 huecos.
- Modelo de datos de MongoDB diseñado: 7 colecciones.
- Plan reescrito a v2 (25 semanas) y `DECISIONES.md` arrancado.
- Prototipo del parte diario para enseñárselo a los jefes.

**El giro del proyecto**
Las respuestas invalidaron medio plan. Los trabajadores **no usan la aplicación**: los tres jefes apuntan cada día quién ha trabajado y en qué obra. Se cobra por días trabajados, no por horas. Y todo gira alrededor de las obras, que no estaban contempladas.

Desaparecieron las tres partes más difíciles (login de 40 personas, fichaje en movilidad, adopción de la plantilla) y aparecieron dos nuevas (obras y cálculo de nómina).

**Aprendido**
- Preguntar antes de programar vale meses. Dos semanas de Fase 0 evitaron construir lo que no era.
- Lo que más molesta del sistema actual es la mejor pista de cuál es la funcionalidad estrella.

---

## 2026-08-18 · lunes · ~1 h

**Hecho**
- Arranque del proyecto: buscar referencias y ejemplos con código.
- Revisados proyectos open source de control de asistencia.
- Elegido el stack: Next.js + MongoDB.
- Preparado el cuestionario para la reunión con los jefes.

---

## Plantilla para copiar

```markdown
## AAAA-MM-DD · día · ~X h

**Hecho**
-

**Aprendido**
-

**Atascado en**
-

**Pendiente**
-
```

> Lo de **Atascado en** no lo quites por vergüenza. Dentro de un año, leer en qué te atascabas y comprobar que ya no te atascas es la mejor forma de ver cuánto has aprendido. Y si alguna vez te vuelve a pasar lo mismo, aquí está la solución escrita.
