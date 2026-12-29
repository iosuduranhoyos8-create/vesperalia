# Vesperalia: El Conservatorio de las Estrellas

Juego original de magia en mundo abierto para Meta Quest 3 y 3S (WebXR), PC y móvil.

**Jugar:** https://iosuduranhoyos8-create.github.io/vesperalia/

En el Quest, abre esa dirección en el navegador y pulsa **Entrar en VR**.

## Historia

La partida empieza en Puerto Calma, en casa de tía Remedios, la noche en que todos los sonidos se apagan.

1. **La casa muda.** Tres objetos zumban y abren el baúl de la abuela.
2. **El andén de la marea seca.** El mar se ha retirado y deja al aire una vía de tren. Hay que encender los faroles para llamar a la bruma.
3. **El tren nocturno.** Un viaje en el *Nocturno*, con el Silencio detrás, hasta la estación del castillo.
4. **El Conservatorio de las Estrellas.** Clases, notas perdidas, bosque, aldea y final.

El prólogo se puede saltar desde el menú.

## Controles

| Acción | Quest | PC |
| --- | --- | --- |
| Moverse | Joystick izquierdo | WASD |
| Girar / mirar | Joystick derecho a los lados | Ratón |
| Teletransporte | Joystick derecho hacia delante | |
| Dibujar un conjuro | Gatillo de la mano de la batuta | Clic derecho |
| Coger objetos y abrir puertas | Agarre | E |
| Hablar | A | E |
| Cuaderno | X | Tab |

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
