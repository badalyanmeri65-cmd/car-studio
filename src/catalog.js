// What a Customer may see. Used by the server and by the static demo build.
export const visibleServices = (db) => db.services.filter((s) => s.visible);
export const visibleGallery = (db) => {
  const visible = visibleServices(db).map((s) => s.id);
  return db.gallery.filter((p) => visible.includes(p.serviceId));
};
