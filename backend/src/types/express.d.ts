declare namespace Express {
  interface Request {
    user?: {
      email: string;
      provider?: "credentials" | "google" | "github";
    };
  }
}
