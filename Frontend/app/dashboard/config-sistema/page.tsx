"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Save,
  Server,
  Database,
  Globe,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { API_URL } from "@/lib/api";

interface ConfigLocal {
  nombreInstitucion: string;
  correoContacto: string;
  telefono: string;
}

const CONFIG_KEY = "edugest_config_sistema";

const defaultConfig: ConfigLocal = {
  nombreInstitucion: "EduGestión",
  correoContacto: "",
  telefono: "",
};

export default function ConfigSistemaPage() {
  const [config, setConfig] = useState<ConfigLocal>(defaultConfig);
  const [guardando, setGuardando] = useState(false);
  const [userRole, setUserRole] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (raw) setConfig({ ...defaultConfig, ...JSON.parse(raw) });
    } catch {
      /* configuración corrupta: usar valores por defecto */
    }
    const role = localStorage.getItem("userRole");
    if (role) setUserRole(+role);
  }, []);

  const guardar = async () => {
    setGuardando(true);
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
      await new Promise((r) => setTimeout(r, 400));
      toast.success("Configuración guardada");
    } catch {
      toast.error("No se pudo guardar la configuración");
    } finally {
      setGuardando(false);
    }
  };

  const set = (k: keyof ConfigLocal, v: string) =>
    setConfig((prev) => ({ ...prev, [k]: v }));

  const apiBase = API_URL || "http://localhost:5001";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Configuración del Sistema
        </h1>
        <p className="text-muted-foreground">
          Preferencias generales y estado de los servicios
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Save className="h-4 w-4" /> Datos de la institución
            </CardTitle>
            <CardDescription>
              Se guardan localmente en este navegador.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre de la institución</Label>
              <Input
                id="nombre"
                value={config.nombreInstitucion}
                onChange={(e) => set("nombreInstitucion", e.target.value)}
                placeholder="EduGestión"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="correo">Correo de contacto</Label>
              <Input
                id="correo"
                type="email"
                value={config.correoContacto}
                onChange={(e) => set("correoContacto", e.target.value)}
                placeholder="contacto@colegio.edu.bo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tel">Teléfono</Label>
              <Input
                id="tel"
                value={config.telefono}
                onChange={(e) => set("telefono", e.target.value)}
                placeholder="+591 00000000"
              />
            </div>
            <Button onClick={guardar} disabled={guardando} className="gap-2">
              <Save className="h-4 w-4" />
              {guardando ? "Guardando..." : "Guardar cambios"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Server className="h-4 w-4" /> Estado de los servicios
            </CardTitle>
            <CardDescription>
              Entorno en el que se está ejecutando la aplicación.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-2 text-sm">
                <Globe className="h-4 w-4 text-muted-foreground" />
                Frontend
              </div>
              <Badge variant="outline">
                {typeof window !== "undefined" ? window.location.origin : "—"}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-2 text-sm">
                <Server className="h-4 w-4 text-muted-foreground" />
                API Backend
              </div>
              <Badge variant="outline" className="max-w-[60%] truncate">
                {apiBase}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-2 text-sm">
                <Database className="h-4 w-4 text-muted-foreground" />
                Base de datos
              </div>
              <Badge variant="secondary">PostgreSQL</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                Sesión actual
              </div>
              <Badge variant="secondary">
                {userRole !== null ? `Rol #${userRole}` : "—"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
              <UserCog className="h-3 w-3" />
              Los datos sensibles (JWT, BD, claves) se gestionan en el servidor,
              nunca en el navegador.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
