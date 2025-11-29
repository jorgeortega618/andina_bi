import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Package, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Comercializadora Andina S.A.S.
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Plataforma de Business Intelligence
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-xl p-8 mb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="flex flex-col items-center p-4">
                <BarChart3 className="h-12 w-12 text-blue-600 mb-2" />
                <h3 className="font-semibold text-gray-900">Dashboard Gerencial</h3>
                <p className="text-sm text-gray-600 mt-1">Visión estratégica del negocio</p>
              </div>
              <div className="flex flex-col items-center p-4">
                <TrendingUp className="h-12 w-12 text-green-600 mb-2" />
                <h3 className="font-semibold text-gray-900">Dashboard Comercial</h3>
                <p className="text-sm text-gray-600 mt-1">Ventas y clientes</p>
              </div>
              <div className="flex flex-col items-center p-4">
                <Package className="h-12 w-12 text-purple-600 mb-2" />
                <h3 className="font-semibold text-gray-900">Dashboard Operativo</h3>
                <p className="text-sm text-gray-600 mt-1">Inventario y cartera</p>
              </div>
              <div className="flex flex-col items-center p-4">
                <Users className="h-12 w-12 text-orange-600 mb-2" />
                <h3 className="font-semibold text-gray-900">Análisis Integral</h3>
                <p className="text-sm text-gray-600 mt-1">KPIs y métricas clave</p>
              </div>
            </div>

            <Link href="/login">
              <Button size="lg" className="text-lg px-8 py-6">
                Iniciar Sesión
              </Button>
            </Link>
          </div>

          <div className="text-gray-600">
            <p>Accede a dashboards interactivos con KPIs, gráficos y análisis en tiempo real</p>
          </div>
        </div>
      </div>
    </div>
  );
}
