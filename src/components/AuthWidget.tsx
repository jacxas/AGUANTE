"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface AuthUser {
  id: number;
  email: string;
  name: string;
  provider: string;
  avatarUrl: string;
}

export default function AuthWidget() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const payload = (await response.json()) as { success: boolean; user: AuthUser | null };
        if (!cancelled) setUser(payload.user ?? null);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  }

  if (loading) {
    return <div className="h-9 w-24 animate-pulse rounded-full bg-night-800" aria-hidden />;
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/dashboard" className="btn-ghost btn-sm">
          Mi panel
        </Link>
        <button type="button" onClick={logout} className="text-xs text-night-400 hover:text-night-200">
          Salir
        </button>
      </div>
    );
  }

  return (
    <Link href="/login" className="btn-ghost btn-sm">
      Ingresar
    </Link>
  );
}
