// Downloads the backend OpenAPI spec to openapi/openapi.json (PRD 13.5).
// Writes to a temp file first and renames it only on success, so a failed
// download leaves the pinned spec unchanged.
import { rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const url =
  process.env.API_SPEC_URL ?? "http://localhost:8000/api/v1/openapi.json";
const target = join(process.cwd(), "openapi/openapi.json");
const temp = `${target}.tmp`;

try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const spec = await res.json();
  if (typeof spec?.openapi !== "string" || typeof spec?.paths !== "object") {
    throw new Error("The response is not an OpenAPI document");
  }
  await writeFile(temp, `${JSON.stringify(spec, null, 2)}\n`);
  await rename(temp, target);
  console.log(`Pulled ${url} → openapi/openapi.json (OpenAPI ${spec.openapi})`);
} catch (error) {
  await rm(temp, { force: true });
  console.error(`api:pull failed for ${url}: ${error.message}`);
  process.exit(1);
}
