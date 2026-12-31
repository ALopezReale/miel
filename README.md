# 🍯 Miel

Plan de lectura bíblica **mobile first** que funciona **sin conexión**. Se arma el plan, se marca cada lectura y se va llenando el frasco.

> «Deseables son más que el oro, y más que mucho oro afinado; y dulces más que miel, y que la que destila del panal.» — Salmo 19:10

**App:** https://alopezreale.github.io/miel/

## Qué tiene
- **Plan cronológico con Salmos y Sapienciales todos los días**, de Ernesto David Alberti ([canal de WhatsApp](https://whatsapp.com/channel/0029Vb9v4k95q08g8mGsMu2L)), más otros 14 planes listos y un creador en cuatro pasos.
- Géneros en secuencia (o en día fijo), orden cronológico o hebreo, repeticiones, días libres, con fechas o a tu ritmo.
- Frasco que se llena con los días de tu semana (3, 5, 7…), racha, niveles y medallas. Desmarcar una lectura deshace todo lo que había sumado.
- Ponerse al día, recordatorio en Google Calendar, archivo `.ics` con cada lectura.
- Compartir: imagen vertical para estados, cuadrada para chats y link con miniatura.
- 20 Biblias en español para abrir en YouVersion.
- El progreso queda solo en el teléfono; se exporta como texto, archivo o HTML.

## Instalar en el celular
- **Android (Chrome):** menú ⋮ → **Instalar app**.
- **iPhone (Safari):** Compartir → **Agregar a inicio**.

## Cómo está hecha
| Ruta | Qué es |
|---|---|
| `index.html` | La app completa, generada desde `src/` |
| `src/*.js`, `src/style.css` | Código fuente |
| `src/build.py` | Une todo en `index.html` y `miel.html` (versión suelta) |
| `src/paginas.py` | Genera íconos, miniaturas y las páginas `e/`, `v/` y `m/` de los links |
| `sw.js` | Modo sin conexión y avisos |

Al publicar cambios, subir también el número de `VERSION` en `sw.js` y `src/core.js`.

## Créditos
- *Plan de Lectura Bíblica en un año, ordenado cronológicamente* © 2026 Ernesto David Alberti, licencia [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es). Se incluye sin cambios (`src/eda.js`).
- Versículos dentro de la app: Reina-Valera 1909, dominio público.

## Regla: los planes ya empezados no se tocan

Ninguna versión nueva puede cambiar un plan en curso ni obligar a reinstalar. La app se actualiza sola al abrirla.

- Los datos viejos se leen como están. Una opción nueva es un campo nuevo, y si falta, la app se comporta como antes (ejemplo: `cfg.seq` para los géneros en secuencia; sin él sigue el cuadro de días fijos).
- Los cambios de formato o de plan se ofrecen, no se aplican solos.
- Antes de estrenar una versión, la app guarda una copia automática (Ajustes → Mi progreso).
- Antes de publicar: `git show HEAD:index.html > /tmp/vieja.html && python3 src/pruebas/planes_viejos.py /tmp/vieja.html`. Tiene que decir "0 con cambios". Si la versión trae tipos de plan nuevos, sumar `--guardar X.Y.Z` para guardar planes de ejemplo.
- Subir juntos `VERSION` en `src/core.js` y en `sw.js`.
- Al compartir o sumar al calendario nunca va el link a la app de la Biblia.
