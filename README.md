# CARHEMA — Diseño y Construcción

Landing page inmersiva para **CARHEMA**, despacho de arquitectura, decoración de interiores y construcción.

La página abre con una experiencia cinematográfica en 3D: al hacer scroll, una residencia se construye ante ti en 8 fases —desde el plano técnico hasta la revelación final— con la cámara siguiendo un recorrido interpolado. Debajo continúan las secciones de contenido tradicionales.

## Características

- **Experiencia 3D procedural** — La casa completa (estructura, ventanas, mobiliario, piscina, vegetación) se genera por código con Three.js, sin modelos externos.
- **8 fases de obra** sincronizadas al scroll, con recorrido de cámara suavizado.
- **Tema claro / oscuro** que transforma también la escena 3D: de luz solar y atardecer a luz de luna, cielo estrellado, lámparas exteriores y luz bajo el agua. Se guarda en `localStorage` y respeta `prefers-color-scheme`.
- **Galería** con lightbox (teclado, swipe táctil y navegación prev/next).
- **Formulario de cotización** que arma el mensaje y lo abre en WhatsApp.
- **Mapa** de la ubicación real y enlaces a redes sociales.
- Responsive y con navbar flotante.

## Stack

| | |
|---|---|
| Build | Vite 5 |
| 3D | Three.js |
| Base | HTML + CSS + JavaScript (sin framework) |

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # genera dist/
npm run preview  # sirve el build
```

## Estructura

```
├── index.html          # Marcado: fases 3D + secciones de contenido
├── src/
│   ├── main.js         # Escena, cámara, scroll, tema, lightbox, formulario
│   ├── house.js        # Casa procedural en Three.js
│   └── style.css       # Estilos y variables de tema
└── public/
    ├── galeria/        # Fotos de proyectos (img1–img9)
    ├── logo_carhema.jpg
    └── carhema_fondo.png
```

## Configuración

Datos de contacto y enlaces a personalizar:

- **WhatsApp** — constante `WHATSAPP_NUMBER` en `src/main.js` y los enlaces `wa.me` en `index.html`.
- **Ubicación** — coordenadas del iframe del mapa en la sección `#ubicacion`.
- **Redes sociales** — enlaces en el footer.
- **Galería** — reemplaza las imágenes en `public/galeria/`.

---

Creado por [Aram Pérez](https://portafolio-chi-tawny-37.vercel.app)
