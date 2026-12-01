export function canEditDocument(ownerId: string, userId: string) {
  return ownerId === userId;
}
