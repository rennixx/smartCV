export function isAdminAuthorized(request: Request): boolean {
  const configured = process.env.ADMIN_KEY?.trim();
  const adminKey = configured && configured.length > 0 ? configured : "admin123";
  const provided = request.headers.get("x-admin-key")?.trim();
  return provided === adminKey;
}
