// src/components/auth/AuthCard.tsx
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

export function AuthCard() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regControl, setRegControl] = useState("");
  const [regFaculty, setRegFaculty] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      email: loginEmail.trim().toLowerCase(),
      password: loginPass,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      toast.error("Correo o contraseña incorrectos.");
      return;
    }
    toast.success("¡Bienvenido!");
    router.refresh();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPass,
          controlNumber: regControl,
          faculty: regFaculty,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo registrar.");
        return;
      }
      const signInRes = await signIn("credentials", {
        email: regEmail.trim().toLowerCase(),
        password: regPass,
        redirect: false,
      });
      if (signInRes?.error) {
        toast.success("Cuenta creada. Inicia sesión.");
        setMode("login");
      } else {
        toast.success("¡Cuenta creada! Bienvenido.");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#101d17] via-[#1c3329] to-[#24503d] p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#17493a] to-[#c99e4e] flex items-center justify-center text-2xl shadow-lg">
              🍔
            </div>
            <div className="text-3xl font-extrabold tracking-tight text-white">
              UNI<span className="text-[#c99e4e]">FOOD</span>
            </div>
          </div>
          <p className="text-sm text-white/70">
            Plaza FCAM · Pedidos sin filas
          </p>
        </div>

        <Card className="p-6">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "login" | "register")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Iniciar sesión</TabsTrigger>
              <TabsTrigger value="register">Crear cuenta</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-4 space-y-3">
              <form onSubmit={handleLogin} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Correo</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="tu@correo.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pass">Contraseña</Label>
                  <Input
                    id="pass"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Entrando…" : "Entrar"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="mt-4 space-y-3">
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rname">Nombre completo</Label>
                  <Input
                    id="rname"
                    required
                    minLength={2}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Mariana Ríos"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="remail">Correo</Label>
                  <Input
                    id="remail"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="tu@correo.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rpass">Contraseña</Label>
                  <Input
                    id="rpass"
                    type="password"
                    required
                    minLength={8}
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="Mín. 8, mayús, minús, número, especial"
                  />
                  <p className="text-xs text-muted-foreground">
                    Política: mínimo 8 caracteres, con mayúscula, minúscula,
                    número y carácter especial.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="rctrl">N.º control</Label>
                    <Input
                      id="rctrl"
                      value={regControl}
                      onChange={(e) => setRegControl(e.target.value)}
                      placeholder="22140317"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rfac">Facultad</Label>
                    <Input
                      id="rfac"
                      value={regFaculty}
                      onChange={(e) => setRegFaculty(e.target.value)}
                      placeholder="FCAM"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creando…" : "Crear cuenta"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>

        <p className="text-center text-xs text-white/70">
          Al registrarte aceptas nuestro{" "}
          <a href="/privacidad" className="underline">aviso de privacidad</a>.
        </p>
      </div>
    </div>
  );
}
