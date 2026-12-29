# Vesperalia: El Conservatorio de las Estrellas

Juego original de magia en mundo abierto para Meta Quest 3 y 3S (WebXR), PC y móvil.

**Jugar:** https://iosuduranhoyos8-create.github.io/vesperalia/

En el Quest, abre esa dirección en el navegador y pulsa **Entrar en VR**.

En el móvil, abre la misma dirección. En iPhone, **Compartir → Añadir a pantalla de inicio** lo abre a pantalla completa.

## Historia

La partida empieza en Puerto Calma, en casa de tía Remedios, la noche en que todos los sonidos se apagan.

1. **La casa muda.** Tres objetos zumban y abren el baúl de la abuela.
2. **El andén de la marea seca.** El mar se ha retirado y deja al aire una vía de tren. Hay que encender los faroles para llamar a la bruma.
3. **El tren nocturno.** Un viaje en el *Nocturno*, con el Silencio detrás, hasta la estación del castillo.
4. **El taller de batutas.** En la estación, la lutier Berenguela Arce ayuda a encontrar tu batuta ideal. Hay cuatro posibles y cada una da una ventaja.
5. **El Conservatorio de las Estrellas.** Clases, notas perdidas, bosque, aldea y final.

El prólogo se puede saltar desde el menú.

## Controles

| Acción | Quest | PC | Móvil |
| --- | --- | --- | --- |
| Moverse | Joystick izquierdo | WASD | Pulgar izquierdo |
| Correr | | Mayús | Estirar más el pulgar |
| Girar / mirar | Joystick derecho a los lados | Ratón | Arrastrar por la derecha |
| Teletransporte | Joystick derecho hacia delante | | |
| Lanzar el conjuro elegido | | Clic izquierdo | Botón grande |
| Dibujar un conjuro | Gatillo de la mano de la batuta | Clic derecho | Botón del lápiz |
| Coger objetos y abrir puertas | Agarre | E | Tocar o botón dorado |
| Hablar | A | E | Tocar o botón dorado |
| Cuaderno | X | Tab | Botón Cuaderno |

## Gráficos

En **Cuaderno → Ajustes → Gráficos** se elige Auto, Bajo, Medio, Alto o Ultra. Auto se adapta al dispositivo y baja solo si va lento.

## Desarrollo

```bash
npm install
npm run build
```

El código está en `src/` y la plantilla en `page.html`. La compilación genera `index.html`, que carga las texturas, personas y muebles de `assets/`. Hay que abrirlo desde un servidor web.

`tools/` contiene los programas que prepararon esos archivos.

## Créditos

Historia, escenarios, código, sonido y música: originales de este proyecto.

- Texturas, muebles y cielo fotografiados: [Poly Haven](https://polyhaven.com), CC0.
- Base de los personajes, ropa y pelo: [MakeHuman](http://www.makehumancommunity.org), CC0.
