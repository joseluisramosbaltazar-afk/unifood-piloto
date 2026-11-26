// src/components/app/views/ProfileView.tsx
"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { UserProfile } from "@/lib/types";

export function ProfileView() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<{ orderCount: number; totalSpent: number } | null>(null);
  const [name, setName] = useState("");
  const [control, setControl] = useState("");
  const [faculty, setFaculty] = useState("");
  const [saving, setSaving] = useState(false);

  // Password change
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.profile) {
          setProfile(d.profile);
          setName(d.profile.name ?? "");
          setControl(d.profile.controlNumber ?? "");
          setFaculty(d.profile.faculty ?? "");
          setStats(d.stats);
        }
      });
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          controlNumber: control,
          faculty,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo guardar.");
        return;
      }
      toast.success("Perfil actualizado.");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setChangingPass(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currentPass,
          newPassword: newPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo cambiar la contraseña.");
        return;
      }
      toast.success("Contraseña actualizada.");
      setCurrentPass("");
      setNewPass("");
    } finally {
      setChangingPass(false);
    }
  }

  if (!profile) {
    return <p className="text-muted-foreground">Cargando perfil…</p>;
  }

  const initials = (profile.name ?? "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">👤 Mi perfil</h2>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        {/* Profile card */}
        <Card className="p-6 text-center">
          <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-[#17493a] to-[#c99e4e] flex items-center justify-center text-white text-3xl font-extrabold">
            {initials}
          </div>
          <h3 className="font-bold text-lg mt-3">{profile.name}</h3>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
          <Badge className="mt-2">
            {profile.role === "ADMIN"
              ? "Administrador"
              : profile.role === "VENDEDOR"
              ? "Vendedor"
              : "Cliente"}
          </Badge>

          {stats && (
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="bg-muted/40 rounded-lg p-3">
                <div className="text-xl font-extrabold text-[#17493a]">
                  {stats.orderCount}
                </div>
                <div className="text-xs text-muted-foreground">Pedidos</div>
              </div>
              <div className="bg-muted/40 rounded-lg p-3">
                <div className="text-xl font-extrabold text-[#17493a]">
                  ${stats.totalSpent}
                </div>
                <div className="text-xs text-muted-foreground">Gastado</div>
              </div>
            </div>
          )}
        </Card>

        {/* Settings */}
        <div className="space-y-6">
          {/* Edit profile */}
          <Card className="p-5">
            <h3 className="font-bold mb-3">⚙️ Datos personales</h3>
            <form onSubmit={saveProfile} className="space-y-3">
              <div className="space-y-1.5">
                <Label>Nombre</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>N.º control</Label>
                  <Input value={control} onChange={(e) => setControl(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Facultad</Label>
                  <Input value={faculty} onChange={(e) => setFaculty(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Correo</Label>
                <Input value={profile.email} disabled className="bg-muted/40" />
                <p className="text-xs text-muted-foreground mt-1">
                  El correo no se puede cambiar.
                </p>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Guardando…" : "Guardar cambios"}
              </Button>
            </form>
          </Card>

          {/* Change password */}
          <Card className="p-5">
            <h3 className="font-bold mb-3">🔒 Cambiar contraseña</h3>
            <form onSubmit={changePassword} className="space-y-3">
              <div className="space-y-1.5">
                <Label>Contraseña actual</Label>
                <Input
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Nueva contraseña</Label>
                <Input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <p className="text-xs text-muted-foreground">
                  Mín. 8 caracteres, con mayúscula, minúscula, número y especial.
                </p>
              </div>
              <Button type="submit" variant="secondary" disabled={changingPass}>
                {changingPass ? "Cambiando…" : "Cambiar contraseña"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
