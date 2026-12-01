export const demoUsers = [
  { id: "ali", name: "Ali Ammar", email: "ali@folio.demo", initials: "AA", color: "#5b5bd6" },
  { id: "maya", name: "Maya Chen", email: "maya@folio.demo", initials: "MC", color: "#d65b7a" },
  { id: "noah", name: "Noah Williams", email: "noah@folio.demo", initials: "NW", color: "#25856a" },
] as const;

export type DemoUserId = (typeof demoUsers)[number]["id"];

export function isDemoUser(value: unknown): value is DemoUserId {
  return typeof value === "string" && demoUsers.some((user) => user.id === value);
}

export function getDemoUser(id: string) {
  return demoUsers.find((user) => user.id === id) ?? demoUsers[0];
}
