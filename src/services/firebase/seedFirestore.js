export async function seedFirestoreIfEmpty() {
  // Automatic anonymous seeding is disabled once Firestore security rules restrict
  // writes to authenticated admins. Admins can sync default data inside /admin.
  return false;
}
