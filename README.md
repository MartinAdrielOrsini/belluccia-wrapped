# Belluccia Wrapped 2026

Las cartas de los mejores trabajos del año de la cátedra Belluccia (Diseño Gráfico 3, FADU · UBA), al estilo de las cartas de Wrapped.

**Flujo:** intro → sobre holográfico (deslizar para abrir) → cartas N.º4 a N.º2 (tocar para dar vuelta, deslizar para pasar) → la N.º1 aparece tapada y se revela → cierre.

## Editar el contenido
Todo está en **`js/data.js`**: títulos, autores, datos del frente y del dorso, textos de intro y cierre.
Las imágenes van en **`img/`** (cuadradas, mínimo 600×600; se recortan en círculo). Cambiá la ruta `imagen` de cada trabajo.

## Verlo en local
```
python3 -m http.server
```
y abrí http://localhost:8000

## Publicar
Settings → Pages → Deploy from branch → `main` / root. Queda en `https://<usuario>.github.io/belluccia-wrapped/`.

Sin dependencias ni build: HTML, CSS y JS. Tipografía Archivo (OFL) incluida en `fonts/`.
