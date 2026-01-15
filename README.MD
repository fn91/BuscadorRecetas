# 🍲 Recetario — Buscador de Recetas con modo oscuro e idioma español 🇪🇸

Aplicación web moderna para **buscar, visualizar y guardar recetas** usando la API pública [TheMealDB](https://www.themealdb.com/).  
Compatible con búsquedas **en español e inglés**, con detección automática de ingredientes, regiones y categorías comunes.

---

## ✨ Características principales

- 🔍 **Búsqueda inteligente**: acepta términos en español (p. ej. *pollo*, *ensalada*, *italiana*, *postre*…).  
- 💬 Traducción automática ES ⇆ EN (usa diccionario local ampliado).  
- 🧠 **Orden A→Z / Z→A** y filtro de “sólo favoritos”.  
- ⭐ **Favoritos persistentes** guardados en `localStorage`.  
- 🌗 **Interfaz moderna y accesible** con tema oscuro “gourmet”.  
- ⚡ **Debounce de búsqueda** para no saturar la API.  
- 📱 **Diseño responsive** adaptable a escritorio y móvil.

---

## 🚀 Tecnologías

- **HTML5** semántico  
- **CSS3** (custom properties + grid + flexbox)  
- **JavaScript puro (ES6)**  
- **Fetch API**  
- **LocalStorage**  

---

## 📦 Instalación y uso

1. Clona o descarga el repositorio.
   ```bash
   git clone https://github.com/tu-usuario/recetario.git
   cd recetario
   ```
2. Abre el archivo `index.html` en tu navegador.

---

## 🧭 Ejemplos de búsqueda
| Español | Resultado |
| :--- | :--- |
| **pollo** | Recetas con pollo |
| **ensalada** | Categoría Salad |
| **italiana** | Cocina italiana |
| **postres** | Categoría Dessert |
| **bebidas** | Categoría Drink |

---

## 🔮 Futuras mejoras

- Modal con detalle de ingredientes e instrucciones.
- Cache de resultados (Service Worker / PWA).
- Selector de idioma ES/EN persistente.
- Exportar e importar favoritos en JSON.

---

## 📜 Créditos

- **Datos**: [TheMealDB API](https://www.themealdb.com/)
- **Diseño**: Inspiración en dashboards modernos (modo oscuro minimalista).
- **Desarrollado por**: Claudio 🧑‍💻

---

## ⚖️ Licencia

Este proyecto está bajo la licencia MIT. Consulta el archivo [LICENSE](./LICENSE) para más detalles.