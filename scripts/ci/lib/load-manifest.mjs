export async function loadProductManifest() {
  return import(new URL('../../../app/lib/productManifest.ts', import.meta.url).href);
}
