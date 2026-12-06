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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  CreditCard,
  Package,
  Users,
  RefreshCw,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { API_URL } from "@/lib/api";

interface Indicador {
  id: string;
  titulo: string;
  valor: string;
  detalle: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
}

function getToken(): string {
  return typeof window !== "undefined"
    ? (localStorage.getItem("token") ?? "")
    : "";
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export default function IndicadoresPage() {
  const [indicadores, setIndicadores] = useState<Indicador[]>([]);
  const [loading, setLoading] = useState(true);

  const cargar = async () => {
    setLoading(true);
    try {
      const [estudiantes, deudas, materiales] = await Promise.allSettled([
        fetchJson<Record<string, unknown>[]>("/api/estudiantes"),
        fetchJson<Record<string, unknown>[]>("/api/pagos/deudas"),
        fetchJson<Record<string, unknown>[]>("/api/inventario/materiales"),
      ]);

      const lista: Indicador[] = [];

      if (estudiantes.status === "fulfilled") {
        const rows = estudiantes.value;
        const activos = rows.filter((e) => e.estado === "activo").length;
        lista.push({
          id: "estudiantes",
          titulo: "Estudiantes",
          valor: String(activos),
          detalle: `${rows.length} inscritos en total`,
          icon: GraduationCap,
          color: "text-primary",
          bg: "bg-primary/10",
        });
      }

      if (deudas.status === "fulfilled") {
        const rows = deudas.value;
        const pendiente = rows
          .filter((d) => d.estado_deuda === "pendiente" || d.estado_deuda === "mora")
          .reduce((s, d) => s + parseFloat(String(d.monto ?? 0)), 0);
        const mora = rows.filter((d) => d.estado_deuda === "mora").length;
        lista.push({
          id: "deudas",
          titulo: "Saldo pendiente",
          valor: `Bs ${pendiente.toFixed(2)}`,
          detalle: `${rows.filter((d) => d.estado_deuda !== "pagado").length} deudas abiertas (${mora} en mora)`,
          icon: CreditCard,
          color: "text-warning-foreground",
          bg: "bg-warning/10",
        });
      }

      if (materiales.status === "fulfilled") {
        const rows = materiales.value;
        const bajos = rows.filter(
          (m) => Number(m.stock_actual) <= Number(m.stock_minimo),
        ).length;
        lista.push({
          id: "inventario",
          titulo: "Inventario",
          valor: String(rows.length),
          detalle: `${bajos} materiales con stock bajo`,
          icon: Package,
          color: "text-info",
          bg: "bg-info/10",
        });
      }

      if (estudiantes.status === "rejected") {
        toast.error("No se pudieron cargar los indicadores");
      }

      setIndicadores(lista);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Indicadores</h1>
          <p className="text-muted-foreground">
            Métricas clave del colegio en tiempo real
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2"
          onClick={cargar}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Actualizar
        </Button>
      </div>

      {loading && indicadores.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-3">
                <div className="h-12 w-12 rounded-xl bg-muted" />
                <div className="mt-4 h-6 w-24 bg-muted rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : indicadores.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No hay datos disponibles. Verifique que la sesión sea válida.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {indicadores.map((ind) => {
            const Icon = ind.icon;
            return (
              <Card key={ind.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${ind.bg}`}
                  >
                    <Icon className={`h-6 w-6 ${ind.color}`} />
                  </div>
                  <CardTitle className="text-base mt-4">{ind.titulo}</CardTitle>
                  <CardDescription>{ind.detalle}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold tracking-tight">
                    {ind.valor}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Accesos rápidos
          </CardTitle>
          <CardDescription>
            Continúe con el análisis detallado en los módulos relacionados.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="/dashboard/reportes">Generar reportes</a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href="/dashboard/seguimiento-riesgo">Seguimiento de riesgo</a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href="/dashboard/monitoreo">Monitoreo académico</a>
          </Button>
          <Badge variant="secondary" className="ml-auto">
            <Users className="h-3 w-3 mr-1" /> Datos en vivo
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}
