"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Boton, Objeto } from "@/components/admin/piezas";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ver, setVer] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("El correo o la contraseña no coinciden. Revíselos e inténtelo de nuevo.");
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <main className="p-vidrio w-full max-w-lg rounded-[34px] p-6 sm:p-10">
        <Objeto nombre="templo" className="mx-auto h-28 w-28" />
        <h1 className="mt-4 text-center text-4xl font-extrabold">Bienvenida</h1>
        <p className="mt-2 text-center text-[var(--p-suave)]">
          Entre con su correo para manejar su material.
        </p>
        <form onSubmit={handleLogin} className="mt-7 space-y-5">
          <label className="block">
            <span className="mb-1.5 block font-bold">Correo</span>
            <input
              className="p-campo"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-bold">Contraseña</span>
            <input
              className="p-campo"
              type={ver ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label className="flex min-h-12 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              className="h-6 w-6 accent-[var(--p-acento)]"
              checked={ver}
              onChange={(e) => setVer(e.target.checked)}
            />
            Mostrar la contraseña
          </label>
          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-[var(--p-peligro-suave)] px-4 py-3 font-bold text-[var(--p-peligro)]"
            >
              {error}
            </p>
          )}
          <Boton type="submit" disabled={loading} className="w-full">
            {loading ? "Entrando…" : "Entrar"}
          </Boton>
        </form>
      </main>
    </div>
  );
}
