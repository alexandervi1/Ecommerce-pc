"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Settings, Save, Loader2 } from "lucide-react";
import { Card, Button, Input } from "@/components/ui";
import { useToast, ToastProvider } from "@/components/ui/toast";

interface Settings {
  iva_rate: string;
  currency: string;
  store_name: string;
}

function AdminSettingsContent() {
  const [settings, setSettings] = useState<Settings>({
    iva_rate: "15",
    currency: "USD",
    store_name: "E-Commerce PC",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings({
          iva_rate: data.iva_rate || "15",
          currency: data.currency || "USD",
          store_name: data.store_name || "E-Commerce PC",
        });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast.addToast({ type: "error", message: "Error al cargar configuración" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });

      if (res.ok) {
        toast.addToast({ type: "success", message: "Configuración guardada correctamente" });
      } else {
        toast.addToast({ type: "error", message: "Error al guardar configuración" });
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.addToast({ type: "error", message: "Error al guardar configuración" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/admin" className="p-2 hover:bg-gray-100 rounded-lg transition">
              ←
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
              <p className="text-gray-600">Ajustes generales de la tienda</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Settings className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Impuestos</h2>
                <p className="text-sm text-gray-500">Configura los impuestos aplicados a los productos</p>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label="IVA (%)"
                type="number"
                value={settings.iva_rate}
                onChange={(e) => setSettings({ ...settings, iva_rate: e.target.value })}
                hint="Porcentaje de IVA que se aplicará al subtotal"
              />

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  <strong>Ejemplo:</strong> Con un IVA del 15%, un producto de $100 tendrá un precio final de $115
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-100 rounded-lg">
                <Settings className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">General</h2>
                <p className="text-sm text-gray-500">Configuración general de la tienda</p>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label="Nombre de la tienda"
                value={settings.store_name}
                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                hint="Nombre que se mostrará en la tienda"
              />

              <Input
                label="Moneda"
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                hint="Código de moneda (USD, EUR, MXN, etc.)"
              />
            </div>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSave} isLoading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Guardar Cambios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <ToastProvider>
      <AdminSettingsContent />
    </ToastProvider>
  );
}