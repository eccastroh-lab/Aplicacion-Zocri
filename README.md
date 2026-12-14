# Zocri

Aplicación web sencilla para registrar y organizar ingresos y gastos.

## Cómo usar
1. Abre `index.html` en tu navegador para probarla.
2. Escribe una descripción, cantidad, tipo, categoría y fecha.
3. Zocri calcula automáticamente el total de ingresos, gastos y balance.
4. Puedes buscar, filtrar, eliminar movimientos y exportarlos a CSV.

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub llamado `zocri` (o el nombre que prefieras).
2. Descomprime este archivo ZIP.
3. Sube `index.html`, `styles.css`, `script.js` y `README.md` a la raíz del repositorio.
4. En GitHub abre **Settings → Pages**.
5. En **Build and deployment**, selecciona **Deploy from a branch**.
6. Elige la rama `main` y la carpeta `/ (root)`, luego pulsa **Save**.
7. Espera a que GitHub Pages publique el sitio y abre la URL que te mostrará GitHub.

## Datos y privacidad
- No necesita instalaciones, servidor, claves de API ni base de datos.
- Los movimientos y el nombre se guardan en `localStorage` del navegador y dispositivo.
- Los datos no se sincronizan entre dispositivos ni navegadores.
- Si borras los datos del navegador, también podrías borrar los registros. Exporta CSV periódicamente para conservar una copia.
- La fuente tipográfica externa puede no cargarse sin internet; la aplicación sigue funcionando con fuentes alternativas.

## Archivos
- `index.html`: estructura de la aplicación.
- `styles.css`: diseño adaptable a móviles y computadoras.
- `script.js`: cálculos, almacenamiento y funciones interactivas.
