"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { DashboardFilters } from "@/lib/types";
import { KPICard } from "@/components/dashboard/kpi-card";
import { Filters } from "@/components/dashboard/filters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, Package, AlertTriangle } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface KPIs {
  ventasTotales: number;
  margenBruto: number;
  margenPorcentaje: number;
  inventarioTotal: number;
  carteraMora: number;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function DashboardGerencial() {
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [kpis, setKpis] = useState<KPIs>({
    ventasTotales: 0,
    margenBruto: 0,
    margenPorcentaje: 0,
    inventarioTotal: 0,
    carteraMora: 0,
  });
  const [timeSeriesData, setTimeSeriesData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [tipoVentaData, setTipoVentaData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadKPIs(),
        loadTimeSeries(),
        loadCategoryData(),
        loadTipoVentaData(),
      ]);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadKPIs = async () => {
    try {
      // Ventas Totales y Margen
      let ventasQuery = supabase
        .from("ventas_andina")
        .select("subtotal_cop, margen_total_cop");

      if (filters.startDate) {
        ventasQuery = ventasQuery.gte("fecha", filters.startDate);
      }
      if (filters.endDate) {
        ventasQuery = ventasQuery.lte("fecha", filters.endDate);
      }
      if (filters.region) {
        ventasQuery = ventasQuery.eq("region", filters.region);
      }
      if (filters.segmento) {
        ventasQuery = ventasQuery.eq("segmento", filters.segmento);
      }

      const { data: ventasData } = await ventasQuery;

      const ventasTotales = ventasData?.reduce(
        (sum, v) => sum + (v.subtotal_cop || 0),
        0
      ) || 0;
      const margenBruto = ventasData?.reduce(
        (sum, v) => sum + (v.margen_total_cop || 0),
        0
      ) || 0;

      // Inventario Total
      const { data: inventarioData } = await supabase
        .from("inventario_andina")
        .select("valor_inventario_cop")
        .order("fecha_corte", { ascending: false })
        .limit(100);

      const inventarioTotal = inventarioData?.reduce(
        (sum, i) => sum + (i.valor_inventario_cop || 0),
        0
      ) || 0;

      // Cartera en Mora
      let carteraQuery = supabase
        .from("cartera_andina")
        .select("saldo_cop")
        .gt("dias_mora", 0);

      if (filters.region) {
        carteraQuery = carteraQuery.eq("region", filters.region);
      }

      const { data: carteraData } = await carteraQuery;

      const carteraMora = carteraData?.reduce(
        (sum, c) => sum + (c.saldo_cop || 0),
        0
      ) || 0;

      setKpis({
        ventasTotales,
        margenBruto,
        margenPorcentaje: ventasTotales > 0 ? (margenBruto / ventasTotales) * 100 : 0,
        inventarioTotal,
        carteraMora,
      });
    } catch (error) {
      console.error("Error loading KPIs:", error);
    }
  };

  const loadTimeSeries = async () => {
    try {
      let query = supabase
        .from("ventas_andina")
        .select("fecha, subtotal_cop, margen_total_cop");

      if (filters.region) {
        query = query.eq("region", filters.region);
      }
      if (filters.segmento) {
        query = query.eq("segmento", filters.segmento);
      }

      const { data } = await query;

      if (data) {
        const monthlyData: { [key: string]: { ventas: number; margen: number } } = {};

        data.forEach((item) => {
          const month = item.fecha.substring(0, 7); // YYYY-MM
          if (!monthlyData[month]) {
            monthlyData[month] = { ventas: 0, margen: 0 };
          }
          monthlyData[month].ventas += item.subtotal_cop || 0;
          monthlyData[month].margen += item.margen_total_cop || 0;
        });

        const chartData = Object.keys(monthlyData)
          .sort()
          .map((month) => ({
            mes: month,
            Ventas: Math.round(monthlyData[month].ventas / 1000000),
            Margen: Math.round(monthlyData[month].margen / 1000000),
          }));

        setTimeSeriesData(chartData.slice(-12)); // Últimos 12 meses
      }
    } catch (error) {
      console.error("Error loading time series:", error);
    }
  };

  const loadCategoryData = async () => {
    try {
      let query = supabase
        .from("ventas_andina")
        .select("categoria, region, subtotal_cop");

      if (filters.region) {
        query = query.eq("region", filters.region);
      }
      if (filters.segmento) {
        query = query.eq("segmento", filters.segmento);
      }

      const { data } = await query;

      if (data) {
        const categoryMap: {
          [key: string]: { [region: string]: number };
        } = {};

        data.forEach((item) => {
          if (!categoryMap[item.categoria]) {
            categoryMap[item.categoria] = {};
          }
          if (!categoryMap[item.categoria][item.region]) {
            categoryMap[item.categoria][item.region] = 0;
          }
          categoryMap[item.categoria][item.region] += item.subtotal_cop || 0;
        });

        const chartData = Object.keys(categoryMap).map((categoria) => ({
          categoria,
          ...categoryMap[categoria],
        }));

        setCategoryData(chartData);
      }
    } catch (error) {
      console.error("Error loading category data:", error);
    }
  };

  const loadTipoVentaData = async () => {
    try {
      let query = supabase
        .from("ventas_andina")
        .select("tipo_venta, subtotal_cop");

      if (filters.region) {
        query = query.eq("region", filters.region);
      }
      if (filters.segmento) {
        query = query.eq("segmento", filters.segmento);
      }

      const { data } = await query;

      if (data) {
        const tipoVentaMap: { [key: string]: number } = {};

        data.forEach((item) => {
          const tipo = item.tipo_venta || "Contado";
          if (!tipoVentaMap[tipo]) {
            tipoVentaMap[tipo] = 0;
          }
          tipoVentaMap[tipo] += item.subtotal_cop || 0;
        });

        const chartData = Object.keys(tipoVentaMap).map((tipo) => ({
          name: tipo,
          value: Math.round(tipoVentaMap[tipo] / 1000000),
        }));

        setTipoVentaData(chartData);
      }
    } catch (error) {
      console.error("Error loading tipo venta data:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Gerencial</h1>
        <p className="text-gray-600 mt-1">Visión general del negocio</p>
      </div>

      <Filters filters={filters} onFilterChange={setFilters} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Ventas Totales"
          value={kpis.ventasTotales}
          format="currency"
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Margen Bruto"
          value={kpis.margenBruto}
          format="currency"
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Inventario Total"
          value={kpis.inventarioTotal}
          format="currency"
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Cartera en Mora"
          value={kpis.carteraMora}
          format="currency"
          icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ventas y Margen Mensual (Millones COP)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Ventas"
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="Margen"
                  stroke="#10b981"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ventas por Tipo (Millones COP)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={tipoVentaData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}M`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {tipoVentaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ventas por Categoría y Región</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoria" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Caribe" stackId="a" fill="#3b82f6" />
                <Bar dataKey="Pacífico" stackId="a" fill="#10b981" />
                <Bar dataKey="Eje Cafetero" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Santanderes" stackId="a" fill="#ef4444" />
                <Bar dataKey="Llanos" stackId="a" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
