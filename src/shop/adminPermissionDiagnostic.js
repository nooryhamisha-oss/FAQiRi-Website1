export const ADMIN_ACCESS_DIAGNOSTIC_KEYS = [
  "products.manage",
  "products.images.write",
  "products.publish",
];

export function summarizeAdminPermissionChecks(permissions = {}) {
  return Object.fromEntries(ADMIN_ACCESS_DIAGNOSTIC_KEYS.map((key) => [key, permissions[key] === true]));
}
