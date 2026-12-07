# Gestión del proyecto TI3062-20

**Autor:** Nicolas Tapia · Lista 20
**Publicación:** [ti3062-20.pages.dev](https://ti3062-20.pages.dev/)
**Caso:** inventario y trazabilidad de spools en una bodega minera simulada.

Este sitio registra la planificación, la comparación cloud, los controles NIST,
la implementación, la topología, las pruebas, las evidencias y la evaluación
final. La aplicación de inventario se ejecuta por separado en AWS Academy.

## Uso

1. Abre la URL publicada. Al entrar por primera vez, se carga
   [data/proyecto-20.json](data/proyecto-20.json).
2. Edita un módulo y guarda. Los cambios se guardan localmente en IndexedDB
   para ese navegador y URL. Exporta el JSON para conservar una copia o
   trasladarla a otro equipo.
3. **Importar JSON** restaura el proyecto completo, incluidas las capturas y el
   mapa. Confirma el reemplazo cuando el sistema lo solicite.
4. En **Informe PDF → Generar PDF**, selecciona **Guardar como PDF** en el
   diálogo del navegador. El informe usa los datos guardados en la aplicación.
5. Para la defensa, cambia un dato, guárdalo y genera de nuevo el PDF. Comprueba
   que refleje el cambio.

## Desarrollo y publicación

Puedes probar el sitio servido por HTTP desde la raíz del repositorio:

```sh
node scripts/build.mjs
python -m http.server 8080 --directory dist
```

Abre [http://localhost:8080](http://localhost:8080). En Cloudflare Pages usa la
rama `main`, comando `node scripts/build.mjs` y salida `dist`. El sitio
también funciona con un despliegue estático de la raíz del repositorio.

La revisión pública registra P2 como parcial. P9 tiene restauración verificada
y deja pendiente comprobar la ejecución diaria de cron. Los costos se
describen como estimaciones previas y se deben recalcular si cambian los
supuestos.

## Créditos

La estructura de los módulos y el editor de topología se adaptaron del
prototipo compartido como referencia de la asignatura. El diseño y los datos
de esta versión corresponden al proyecto de lista 20. La ilustración original
combina koi, olas y crisantemos en una composición inspirada en el irezumi.

SweetAlert2 se distribuye con su [licencia MIT](assets/vendor/sweetalert2-LICENSE).

La portada se generó con la herramienta de imágenes integrada. Prompt:

> Wide landscape editorial website masthead illustration, an original traditional Japanese irezumi tattoo flash inspired by woodblock print aesthetics. Horizontal 3:1 intended crop. On the right half a large elegant dark ink koi arcs upward amongst dramatic curling ocean waves and a few vermilion chrysanthemum petals; tiny warm vermilion sun disk behind. Left half mostly open warm ivory washi paper with sparse soft ink waves along the lower edge, ample quiet space to overlay dark typography separately. Ink black, vermilion, aged cream, subtle slate blue. Strong sumi outlines, grainy flat hand-drawn woodblock texture, elegant modern editorial composition. Full bleed, no frame, no borders, no text, no kanji, no symbols, no logos, no actual human skin.
