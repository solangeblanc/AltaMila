# Alta Mila — Maconesasymas (Frontend Portfolio Project)

Aplicación web multipágina, responsive e interactiva desarrollada **100% en frontend** para **Alta Mila / Maconesasymas**, especializada en milanesas XL, tortillas, sándwiches abundantes y combos para compartir.

Construida como proyecto de portfolio enfocada en experiencia de usuario, interfaz oscura con acentos de alto contraste, persistencia local en navegador y simulación de flujo de pedido hacia aplicaciones de delivery (**PedidosYa** y **Rappi**).

---

## Características principales

* **Arquitectura multipágina coherente:**
  * `index.html`: destacados de cocina, especialidades de la casa, sección *Zona Liberada* y manifiesto de marca.
  * `productos.html`: carta completa con filtrado por categoría (*Todos*, *Milanesas*, *Pollo y Pescado*, *Tortillas*, *Sándwiches*), búsqueda en tiempo real por texto/ingrediente, estado vacío con botón de reinicio y vista de detalle en modal.
  * `promociones.html`: combos, descuentos, precios tachados y cupones copiables al portapapeles (`CONEJO15` y `ZONALIBERADA`).
  * `locales.html`: información de sucursales (Belgrano y Palermo), horarios, enlaces a mapas, accesos directos a delivery y resumen sincronizado del carrito.
  * `sobre-nosotros.html`: historia de la marca, métricas rápidas, reglas de cocina y formulario de contacto/eventos con feedback visual.
* **Carrito interactivo con `localStorage` (`js/app.js`):**
  * Agregar, incrementar, decrementar o eliminar productos/combos.
  * Selección de canal de entrega (**PedidosYa** o **Rappi**) persistida en `localStorage`.
  * Cálculo automático de subtotal, descuentos por cupón y total.
  * Copiado del resumen del pedido listo para pegar y acceso directo a la app seleccionada.
* **Microinteracciones y UI:**
  * Efecto *hover* con zoom suave y etiqueta *"Ver detalle"* en las tarjetas de platos/combos.
  * Menú responsive para dispositivos móviles y tablets.
  * Notificaciones flotantes (*toast*) al agregar productos o cambiar de canal.

---

## Identidad visual y stack tecnológico

* **Marcado:** HTML5 semántico (`scroll-smooth`, navegación accesible y estructura multipágina).
* **Estilos:** Tailwind CSS (vía CDN) con paleta personalizada:
  * **Carbon (`#0d0d10`)** y **Panel (`#17171c`)**: fondo oscuro y superficies de tarjetas.
  * **Bordeaux (`#8c4966`)** y **Bordeaux Dark (`#5e2d43`)**: acentos de marca y gradientes.
  * **Lima (`#a3e635`)**: llamados a la acción, etiquetas destacadas y estados activos.
* **JavaScript:** Vanilla JS (ES6+) sin frameworks ni dependencias externas.

---

## Estructura del proyecto

```text
proyectoMaconesas/
├── assets/               # Imágenes de platos, banners, logos y apps de delivery
├── js/
│   └── app.js            # Estado del carrito (localStorage), modal, filtros y UI
├── index.html            # Página de inicio
├── productos.html        # Carta, filtros y buscador
├── promociones.html      # Combos y cupones
├── locales.html          # Sucursales y sección de delivery
├── sobre-nosotros.html   # Historia, valores y formulario de contacto
└── README.md             # Documentación del proyecto
