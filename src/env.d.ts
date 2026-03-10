/// <reference path="../.astro/types.d.ts" />

declare namespace App {
  interface Locals {
    session?: { id: string; user_id: number; expires_at: string };
    user?: { id: number; username: string; role: string; display_name: string | null };
  }
}
