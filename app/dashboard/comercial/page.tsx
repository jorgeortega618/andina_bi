"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { DashboardFilters } from "@/lib/types";
import { KPICard } from "@/components/dashboard/kpi-card";
import { Filters } from "@/components/dashboard/filters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, ShoppingCart, Percent, TrendingUp } from "lucide-react";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface ClienteData {
  cliente_id: string;
  nombre_cliente: string;
  region: string;
  segmento: string;
  ventas: number;
  margen: number;
  ticket_promedio: number;
  num_compras: number;
}

interface MatrizData {
  categoria: string;
  [key: string]: string | number;
}

export default function DashboardComercial() {
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [kpis, setKpis] = useState({
    ticketPromedio: 0,
    frecuenciaCompra: 0,
    margenPromedio: 0,
    clientesActivos: 0,
  });
  const [topClientes, setTopClientes] = useState<ClienteData[]>([]);
  const [matrizData, setMatrizData] = useState<MatrizData[]>([]);
  const [descuentoMargenData, setDescuentoMargenData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadKPIs(),
        loadTopClientes(),
        loadMatrizData(),
        loadDescuentoMargenData(),
      ]);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadKPIs = async () => {
    try {
      let query = supabase
        .from("ventas_andina")
        .select("venta_id, cliente_id, subtotal_cop, margen_total_cop");

      if (filters.startDate) query = query.gte("fecha", filters.startDate);
      if (filters.endDate) query = query.lte("fecha", filters.endDate);
      if (filters.region) query = query.eq("region", filters.region);
      if (filters.segmento) query = query.eq("segmento", filters.segmento);
      if (filters.categoria) query = query.eq("categoria", filters.categoria);

      const { data } = await query;

      if (data) {
        const totalVentas = data.reduce((sum, v) => sum + (v.subtotal_cop || 0), 0);
        const totalMargen = data.reduce((sum, v) => sum + (v.margen_total_cop || 0), 0);
        const numVentas = data.length;
        const clientesUnicos = new Set(data.map((v) => v.cliente_id)).size;

        setKpis({
          ticketPromedio: numVentas > 0 ? totalVentas / numVentas : 0,
          frecuenciaCompra: clientesUnicos > 0 ? numVentas / clientesUnicos : 0,
          margenPromedio: totalVentas > 0 ? (totalMargen / totalVentas) * 100 : 0,
          clientesActivos: clientesUnicos,
        });
      }
    } catch (error) {
      console.error("Error loading KPIs:", error);
    }
  };

  const loadTopClientes = async () => {
    try {
      let ventasQuery = supabase
        .from("ventas_andina")
        .select("cliente_id, subtotal_cop, margen_total_cop");

      if (filters.startDate) ventasQuery = ventasQuery.gte("fecha", filters.startDate);
      if (filters.endDate) ventasQuery = ventasQuery.lte("fecha", filters.endDate);
      if (filters.region) ventasQuery = ventasQuery.eq("region", filters.region);
      if (filters.segmento) ventasQuery = ventasQuery.eq("segmento", filters.segmento);

      const { data: ventasData } = await ventasQuery;

      if (ventasData) {
        const clienteMap: {
          [key: string]: { ventas: number; margen: number; count: number };
        } = {};

        ventasData.forEach((v) => {
          if (!clienteMap[v.cliente_id]) {
            clienteMap[v.cliente_id] = { ventas: 0, margen: 0, count: 0 };
          }
          clienteMap[v.cliente_id].ventas += v.subtotal_cop || 0;
          clienteMap[v.cliente_id].margen += v.margen_total_cop || 0;
          clienteMap[v.cliente_id].count += 1;
        });

        const { data: clientesData } = await supabase
          .from("clientes_andina")
          .select("cliente_id, nombre_cliente, region, segmento");

        const clientesWithData: ClienteData[] = [];

        if (clientesData) {
          clientesData.forEach((cliente) => {
            if (clienteMap[cliente.cliente_id]) {
              const stats = clienteMap[cliente.cliente_id];
              clientesWithData.push({
                cliente_id: cliente.cliente_id,
                nombre_cliente: cliente.nombre_cliente,
                region: cliente.region,
                segmento: cliente.segmento,
                ventas: stats.ventas,
                margen: stats.margen,
                ticket_promedio: stats.ventas / stats.count,
                num_compras: stats.count,
              });
            }
          });
        }

        clientesWithData.sort((a, b) => b.ventas - a.ventas);
        setTopClientes(clientesWithData.slice(0, 20));
      }
    } catch (error) {
      console.error("Error loading top clientes:", error);
    }
  };

  const loadMatrizData = async () => {
    try {
      let query = supabase
        .from("ventas_andina")
        .select("categoria, region, subtotal_cop, margen_total_cop");

      if (filters.startDate) query = query.gte("fecha", filters.startDate);
      if (filters.endDate) query = query.lte("fecha", filters.endDate);
      if (filters.segmento) query = query.eq("segmento", filters.segmento);

      const { data } = await query;

      if (data) {
        const matrizMap: {
          [categoria: string]: {
            [region: string]: { ventas: number; margen: number };
          };
        } = {};

        data.forEach((item) => {
          if (!matrizMap[item.categoria]) {
            matrizMap[item.categoria] = {};
          }
          if (!matrizMap[item.categoria][item.region]) {
            matrizMap[item.categoria][item.region] = { ventas: 0, margen: 0 };
          }
          matrizMap[item.categoria][item.region].ventas += item.subtotal_cop || 0;
          matrizMap[item.categoria][item.region].margen += item.margen_total_cop || 0;
        });

        const chartData: MatrizData[] = Object.keys(matrizMap).map((categoria) => {
          const row: MatrizData = { categoria };
          Object.keys(matrizMap[categoria]).forEach((region) => {
            const stats = matrizMap[categoria][region];
            row[region] = Math.round(stats.ventas / 1000000); // Millones
          });
          return row;
        });

        setMatrizData(chartData);
      }
    } catch (error) {
      console.error("Error loading matriz data:", error);
    }
  };

  const loadDescuentoMargenData = async () => {
    try {
      let query = supabase
        .from("ventas_andina")
        .select("descuento_pct, subtotal_cop, margen_total_cop, categoria");

      if (filters.startDate) query = query.gte("fecha", filters.startDate);
      if (filters.endDate) query = query.lte("fecha", filters.endDate);
      if (filters.region) query = query.eq("region", filters.region);

      const { data } = await query;

      if (data) {
        const chartData = data
          .filter((v) => v.subtotal_cop > 0)
          .map((v) => ({
            descuento: v.descuento_pct || 0,
            margen: ((v.margen_total_cop || 0) / v.subtotal_cop) * 100,
            categoria: v.categoria,
          }));

        setDescuentoMargenData(chartData.slice(0, 200));
      }
    } catch (error) {
      console.error("Error loading descuento/margen data:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Comercial</h1>
        <p className="text-gray-600 mt-1">Análisis de ventas, margen y clientes</p>
      </div>

      <Filters filters={filters} onFilterChange={setFilters} showCategoria />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Ticket Promedio"
          value={kpis.ticketPromedio}
          format="currency"
          icon={<ShoppingCart className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Frecuencia de Compra"
          value={kpis.frecuenciaCompra}
          format="number"
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Margen Promedio"
          value={kpis.margenPromedio}
          format="percent"
          icon={<Percent className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Clientes Activos"
          value={kpis.clientesActivos}
          format="number"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top 20 Clientes por Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Región</TableHead>
                    <TableHead className="text-right">Ventas</TableHead>
                    <TableHead className="text-right">Margen</TableHead>
                    <TableHead className="text-right">Ticket Prom.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topClientes.map((cliente) => (
                    <TableRow key={cliente.cliente_id}>
                      <TableCell className="font-medium">
                        {cliente.nombre_cliente}
                      </TableCell>
                      <TableCell>{cliente.region}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(cliente.ventas)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(cliente.margen)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(cliente.ticket_promedio)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Descuento vs Margen (%)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid />
                <XAxis
                  type="number"
                  dataKey="descuento"
                  name="Descuento %"
                  label={{ value: "Descuento %", position: "bottom" }}
                />
                <YAxis
                  type="number"
                  dataKey="margen"
                  name="Margen %"
                  label={{ value: "Margen %", angle: -90, position: "left" }}
                />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                <Scatter
                  name="Ventas"
                  data={descuentoMargenData}
                  fill="#3b82f6"
                  fillOpacity={0.6}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Matriz Categoría × Región (Millones COP)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Caribe</TableHead>
                    <TableHead className="text-right">Pacífico</TableHead>
                    <TableHead className="text-right">Eje Cafetero</TableHead>
                    <TableHead className="text-right">Santanderes</TableHead>
                    <TableHead className="text-right">Llanos</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matrizData.map((row) => {
                    const total =
                      (Number(row.Caribe) || 0) +
                      (Number(row.Pacífico) || 0) +
                      (Number(row["Eje Cafetero"]) || 0) +
                      (Number(row.Santanderes) || 0) +
                      (Number(row.Llanos) || 0);

                    return (
                      <TableRow key={row.categoria}>
                        <TableCell className="font-medium">
                          {row.categoria}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(Number(row.Caribe) || 0)}M
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(Number(row.Pacífico) || 0)}M
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(Number(row["Eje Cafetero"]) || 0)}M
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(Number(row.Santanderes) || 0)}M
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(Number(row.Llanos) || 0)}M
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {formatNumber(total)}M
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
