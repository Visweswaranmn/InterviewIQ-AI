/** A registered user, as exposed to the client (never includes credentials). */
export interface User {
  id: string;
  name: string;
  email: string;
  /** Optional short bio shown on the profile page. */
  headline?: string;
  /** Deterministic accent color for the avatar fallback. */
  avatarColor: string;
  /** ISO timestamp of account creation. */
  createdAt: string;
}
