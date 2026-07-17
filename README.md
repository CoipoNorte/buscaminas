# 💣 [Buscaminas - Windows XP Clone](https://coiponorte.github.io/buscaminas/)

![Minesweeper](https://img.shields.io/badge/Minesweeper-Windows%20XP-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite)

Una recreación pixel-perfect del clásico **Buscaminas de Windows XP** con soporte completo para desktop y móvil.

![Screenshot](https://via.placeholder.com/600x400?text=Minesweeper+XP+Clone)

## ✨ Características

- 🎨 **Estilo Windows XP auténtico** — Bordes 3D, colores exactos, fuentes, LED display 7-segmentos
- 📱 **100% Responsivo** — Funciona perfectamente en PC, tablet y móvil
- 🎮 **Múltiples modos de control móvil:**
  - **Touch:** Tap para revelar, long-press para bandera
  - **Select:** Botones Dig/Flag para alternar herramienta
  - **Drag & Drop:** Arrastra banderas a las celdas
- 🔍 **Sistema de Zoom** — Zoom 40%-200% con botones +/-/Fit
- 🗺️ **Minimap interactivo** — Click o arrastra para navegar tableros grandes
- 💾 **Persistencia con IndexedDB** — Records y configuración se guardan localmente
- 🏆 **Best Times** — Guarda tus mejores tiempos por dificultad
- ⌨️ **Atajos de teclado** — F2 para nueva partida

## 🎯 Dificultades

| Nivel | Tamaño | Minas |
|-------|--------|-------|
| Beginner | 9×9 | 10 |
| Intermediate | 16×16 | 40 |
| Expert | 30×16 | 99 |
| Custom | Personalizable | Personalizable |

## 🕹️ Controles

### Desktop
- **Click izquierdo** — Revelar celda
- **Click derecho** — Bandera 🚩 → Interrogación ❓ → Vacío
- **Click en número** — Chord (revelar vecinos si flags coinciden)
- **Click medio** — Chord
- **F2** — Nueva partida

### Mobile
- **Tap** — Revelar celda
- **Long press (400ms)** — Ciclo bandera/interrogación
- **Tap en número revelado** — Chord

## 🚀 Instalación

```bash
# Clonar repositorio
git clone https://github.com/CoipoNorworte/minesweeper-xp.git
cd minesweeper-xp

# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

## 📦 Deploy a GitHub Pages

```bash
# Instalar la dependencia de despliegue
npm install

# Generar y publicar en gh-pages
npm run deploy
```

El proyecto ya está configurado para publicar en GitHub Pages usando la ruta `/buscaminas/`. Si tu repositorio tiene otro nombre, cambia `base` en `vite.config.ts`.


## 🛠️ Tecnologías

- **React 19** — UI declarativa con hooks
- **TypeScript** — Tipado estático
- **Vite 7** — Build ultrarrápido
- **Tailwind CSS 4** — Utilidades CSS
- **IndexedDB** — Almacenamiento local persistente
- **vite-plugin-singlefile** — Bundle en un solo HTML

## 📁 Estructura

```
src/
├── App.tsx              # Componente principal
├── engine.ts            # Lógica del juego
├── db.ts                # IndexedDB service
├── index.css            # Estilos Windows XP
└── components/
    ├── Cell.tsx         # Celda del tablero
    ├── Counter.tsx      # Display LED 7-segmentos
    ├── SettingsDialog.tsx
    ├── BestTimesDialog.tsx
    ├── CustomDialog.tsx
    ├── AboutDialog.tsx
    └── WinDialog.tsx
```

## 👨‍💻 Autor

**CoipoNorte**

- GitHub: [@CoipoNorte](https://github.com/CoipoNorte)

## 📄 Licencia

Este proyecto es para uso personal y educativo. El diseño visual de Minesweeper es propiedad de Microsoft.

---

<p align="center">
  Hecho con 💣 y nostalgia por <strong>CoipoNorte</strong>
</p>
