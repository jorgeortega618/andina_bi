export interface Cliente {
  cliente_id: string;
  nombre_cliente: string;
  nit: string;
  segmento: string;
  region: string;
  ciudad: string;
  fecha_alta: string;
  tamano_cliente: string;
  estado: string;
}

export interface Producto {
  producto_id: string;
  sku: string;
  categoria: string;
  subcategoria: string;
  marca: string;
  descripcion: string;
  unidad_medida: string;
  origen: string;
  costo_usd_base: number;
  precio_lista_cop: number;
}

export interface Venta {
  venta_id: string;
  fecha: string;
  cliente_id: string;
  producto_id: string;
  region: string;
  ciudad: string;
  segmento: string;
  categoria: string;
  subcategoria: string;
  cantidad: number;
  precio_unitario_cop: number;
  descuento_pct: number;
  subtotal_cop: number;
  costo_unitario_est_cop: number;
  margen_total_cop: number;
  tipo_venta: string;
  ejecutivo: string;
}

export interface Inventario {
  fecha_corte: string;
  centro_logistico: string;
  producto_id: string;
  categoria: string;
  subcategoria: string;
  stock_unidades: number;
  valor_inventario_cop: number;
}

export interface Cartera {
  documento_id: string;
  cliente_id: string;
  fecha_factura: string;
  fecha_vencimiento: string;
  monto_factura_cop: number;
  saldo_cop: number;
  estado: string;
  dias_mora: number;
  region: string;
  ciudad: string;
}

export interface Importacion {
  importacion_id: string;
  fecha_orden: string;
  fecha_llegada: string;
  proveedor: string;
  pais_origen: string;
  centro_logistico: string;
  trm: number;
  costo_mercancia_usd: number;
  flete_usd: number;
  arancel_cop: number;
  otros_costos_cop: number;
}

export interface KPIData {
  value: number;
  label: string;
  change?: number;
  format?: "currency" | "percent" | "number";
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface DashboardFilters {
  startDate?: string;
  endDate?: string;
  region?: string;
  segmento?: string;
  categoria?: string;
  subcategoria?: string;
  centroLogistico?: string;
}
