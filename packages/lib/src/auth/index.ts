export * from "./better-auth";
export type Session = {
  userId: string;
  email: string;
};

export function requireSession(session: Session | null): asserts session is Session {
  if (!session) {
    throw new Error("Unauthorized");
  }
}
