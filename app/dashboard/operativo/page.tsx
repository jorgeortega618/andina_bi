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
import { Package, AlertCircle, Clock, DollarSign } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface InventarioItem {
  producto_id: string;
  sku: string;
  descripcion: string;
  categoria: string;
  centro_logistico: string;
  stock_unidades: number;
  valor_inventario_cop: number;
  dias_sin_venta: number;
}

interface ClienteMoroso {
  cliente_id: string;
  nombre_cliente: string;
  segmento: string;
  region: string;
  saldo_mora: number;
  max_dias_mora: number;
}

export default function DashboardOperativo() {
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [kpis, setKpis] = useState({
    diasInventario: 0,
    skusRiesgo: 0,
    carteraTotal: 0,
    carteraMora: 0,
  });
  const [inventarioData, setInventarioData] = useState<InventarioItem[]>([]);
  const [agingData, setAgingData] = useState<any[]>([]);
  const [clientesMorosos, setClientesMorosos] = useState<ClienteMoroso[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadKPIs(),
        loadInventarioData(),
        loadAgingData(),
        loadClientesMorosos(),
      ]);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadKPIs = async () => {
    try {
      // Inventario
      let invQuery = supabase
        .from("inventario_andina")
        .select("stock_unidades, valor_inventario_cop");

      if (filters.centroLogistico) {
        invQuery = invQuery.eq("centro_logistico", filters.centroLogistico);
      }

      const { data: invData } = await invQuery;

      const valorInventario = invData?.reduce(
        (sum, i) => sum + (i.valor_inventario_cop || 0),
        0
      ) || 0;

      // Ventas diarias promedio (últimos 30 días)
      const hoy = new Date();
      const hace30dias = new Date(hoy.getTime() - 30 * 24 * 60 * 60 * 1000);

      const { data: ventasRecientes } = await supabase
        .from("ventas_andina")
        .select("subtotal_cop")
        .gte("fecha", hace30dias.toISOString().split("T")[0]);

      const ventasDiarias = ventasRecientes
        ? ventasRecientes.reduce((sum, v) => sum + (v.subtotal_cop || 0), 0) / 30
        : 1;

      const diasInventario = ventasDiarias > 0 ? valorInventario / ventasDiarias : 0;

      // SKUs en riesgo (sin ventas en 90 días)
      const hace90dias = new Date(hoy.getTime() - 90 * 24 * 60 * 60 * 1000);

      const { data: productosConVentas } = await supabase
        .from("ventas_andina")
        .select("producto_id")
        .gte("fecha", hace90dias.toISOString().split("T")[0]);

      const productosConVentasSet = new Set(
        productosConVentas?.map((v) => v.producto_id) || []
      );

      const skusRiesgo = invData
        ? invData.filter(
            (item: any) =>
              item.stock_unidades > 0 && !productosConVentasSet.has(item.producto_id)
          ).length
        : 0;

      // Cartera
      const { data: carteraData } = await supabase
        .from("cartera_andina")
        .select("monto_factura_cop, saldo_cop, dias_mora");

      const carteraTotal = carteraData?.reduce(
        (sum, c) => sum + (c.monto_factura_cop || 0),
        0
      ) || 0;
      const carteraMora = carteraData
        ?.filter((c) => c.dias_mora > 0)
        .reduce((sum, c) => sum + (c.saldo_cop || 0), 0) || 0;

      setKpis({
        diasInventario: Math.round(diasInventario),
        skusRiesgo,
        carteraTotal,
        carteraMora,
      });
    } catch (error) {
      console.error("Error loading KPIs:", error);
    }
  };

  const loadInventarioData = async () => {
    try {
      let invQuery = supabase
        .from("inventario_andina")
        .select("producto_id, categoria, centro_logistico, stock_unidades, valor_inventario_cop")
        .gt("stock_unidades", 0)
        .order("valor_inventario_cop", { ascending: false })
        .limit(50);

      if (filters.centroLogistico) {
        invQuery = invQuery.eq("centro_logistico", filters.centroLogistico);
      }
      if (filters.categoria) {
        invQuery = invQuery.eq("categoria", filters.categoria);
      }

      const { data: invData } = await invQuery;

      if (invData) {
        const productIds = invData.map((item) => item.producto_id);

        const { data: productosData } = await supabase
          .from("productos_andina")
          .select("producto_id, sku, descripcion, categoria")
          .in("producto_id", productIds);

        const { data: ultimasVentas } = await supabase
          .from("ventas_andina")
          .select("producto_id, fecha")
          .in("producto_id", productIds)
          .order("fecha", { ascending: false });

        const ultimaVentaMap: { [key: string]: string } = {};
        ultimasVentas?.forEach((v) => {
          if (!ultimaVentaMap[v.producto_id]) {
            ultimaVentaMap[v.producto_id] = v.fecha;
          }
        });

        const hoy = new Date();
        const inventarioConProductos: InventarioItem[] = [];

        invData.forEach((inv) => {
          const producto = productosData?.find((p) => p.producto_id === inv.producto_id);
          if (producto) {
            const ultimaVenta = ultimaVentaMap[inv.producto_id];
            const diasSinVenta = ultimaVenta
              ? Math.floor(
                  (hoy.getTime() - new Date(ultimaVenta).getTime()) /
                    (1000 * 60 * 60 * 24)
                )
              : 999;

            inventarioConProductos.push({
              producto_id: inv.producto_id,
              sku: producto.sku,
              descripcion: producto.descripcion,
              categoria: producto.categoria,
              centro_logistico: inv.centro_logistico,
              stock_unidades: inv.stock_unidades,
              valor_inventario_cop: inv.valor_inventario_cop,
              dias_sin_venta: diasSinVenta,
            });
          }
        });

        setInventarioData(inventarioConProductos);
      }
    } catch (error) {
      console.error("Error loading inventario data:", error);
    }
  };

  const loadAgingData = async () => {
    try {
      const { data } = await supabase
        .from("cartera_andina")
        .select("dias_mora, saldo_cop");

      if (data) {
        const aging = {
          "0-30": 0,
          "31-60": 0,
          "61-90": 0,
          ">90": 0,
        };

        data.forEach((item) => {
          const dias = item.dias_mora || 0;
          const saldo = item.saldo_cop || 0;

          if (dias <= 30) {
            aging["0-30"] += saldo;
          } else if (dias <= 60) {
            aging["31-60"] += saldo;
          } else if (dias <= 90) {
            aging["61-90"] += saldo;
          } else {
            aging[">90"] += saldo;
          }
        });

        const chartData = Object.keys(aging).map((tramo) => ({
          tramo,
          saldo: Math.round(aging[tramo as keyof typeof aging] / 1000000),
        }));

        setAgingData(chartData);
      }
    } catch (error) {
      console.error("Error loading aging data:", error);
    }
  };

  const loadClientesMorosos = async () => {
    try {
      let carteraQuery = supabase
        .from("cartera_andina")
        .select("cliente_id, region, saldo_cop, dias_mora")
        .gt("dias_mora", 0);

      if (filters.region) {
        carteraQuery = carteraQuery.eq("region", filters.region);
      }

      const { data: carteraData } = await carteraQuery;

      if (carteraData) {
        const clienteMap: {
          [key: string]: { region: string; saldo: number; maxDias: number };
        } = {};

        carteraData.forEach((c) => {
          if (!clienteMap[c.cliente_id]) {
            clienteMap[c.cliente_id] = {
              region: c.region,
              saldo: 0,
              maxDias: 0,
            };
          }
          clienteMap[c.cliente_id].saldo += c.saldo_cop || 0;
          clienteMap[c.cliente_id].maxDias = Math.max(
            clienteMap[c.cliente_id].maxDias,
            c.dias_mora || 0
          );
        });

        const clienteIds = Object.keys(clienteMap);
        const { data: clientesData } = await supabase
          .from("clientes_andina")
          .select("cliente_id, nombre_cliente, segmento")
          .in("cliente_id", clienteIds);

        const morosos: ClienteMoroso[] = [];

        clientesData?.forEach((cliente) => {
          const data = clienteMap[cliente.cliente_id];
          morosos.push({
            cliente_id: cliente.cliente_id,
            nombre_cliente: cliente.nombre_cliente,
            segmento: cliente.segmento,
            region: data.region,
            saldo_mora: data.saldo,
            max_dias_mora: data.maxDias,
          });
        });

        morosos.sort((a, b) => b.saldo_mora - a.saldo_mora);
        setClientesMorosos(morosos.slice(0, 20));
      }
    } catch (error) {
      console.error("Error loading clientes morosos:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Operativo</h1>
        <p className="text-gray-600 mt-1">Gestión de inventario y cartera</p>
      </div>

      <Filters
        filters={filters}
        onFilterChange={setFilters}
        showCategoria
        showCentroLogistico
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Días de Inventario"
          value={kpis.diasInventario}
          format="number"
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="SKUs en Riesgo"
          value={kpis.skusRiesgo}
          format="number"
          icon={<AlertCircle className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Cartera Total"
          value={kpis.carteraTotal}
          format="currency"
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
        <KPICard
          title="Cartera en Mora"
          value={kpis.carteraMora}
          format="currency"
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top 50 Inventarios por Valor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Centro</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Días sin Venta</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventarioData.map((item) => (
                    <TableRow key={item.producto_id}>
                      <TableCell className="font-medium">{item.sku}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {item.descripcion}
                      </TableCell>
                      <TableCell>{item.centro_logistico}</TableCell>
                      <TableCell className="text-right">
                        {formatNumber(item.stock_unidades)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.valor_inventario_cop)}
                      </TableCell>
                      <TableCell
                        className={`text-right ${
                          item.dias_sin_venta > 90
                            ? "text-red-600 font-bold"
                            : item.dias_sin_venta > 60
                            ? "text-orange-600"
                            : ""
                        }`}
                      >
                        {item.dias_sin_venta > 900 ? "N/A" : item.dias_sin_venta}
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
            <CardTitle>Aging de Cartera (Millones COP)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tramo" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="saldo" fill="#3b82f6" name="Saldo (M)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top 20 Clientes Morosos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[300px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Región</TableHead>
                    <TableHead className="text-right">Saldo</TableHead>
                    <TableHead className="text-right">Días Mora</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clientesMorosos.map((cliente) => (
                    <TableRow key={cliente.cliente_id}>
                      <TableCell className="font-medium">
                        {cliente.nombre_cliente}
                      </TableCell>
                      <TableCell>{cliente.region}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(cliente.saldo_mora)}
                      </TableCell>
                      <TableCell
                        className={`text-right ${
                          cliente.max_dias_mora > 90
                            ? "text-red-600 font-bold"
                            : cliente.max_dias_mora > 60
                            ? "text-orange-600"
                            : ""
                        }`}
                      >
                        {cliente.max_dias_mora}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
