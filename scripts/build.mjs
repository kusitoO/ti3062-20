import { cp, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const data = JSON.parse(
  await readFile(new URL("data/proyecto-20.json", root), "utf8"),
);

if (
  data.version !== 1 ||
  data.meta?.nn !== "20" ||
  !Array.isArray(data.tests)
) {
  throw new Error(
    "El archivo data/proyecto-20.json no tiene el formato de TI3062-20.",
  );
}

await mkdir(dist, { recursive: true });
for (const name of ["index.html", "assets", "data"]) {
  await cp(new URL(name, root), new URL(name, dist), { recursive: true });
}
console.log(`Sitio generado en ${fileURLToPath(dist)}`);
