-- ============================================================
-- VISTAS SQL PARA OPTIMIZACIÓN DE CONSULTAS
-- Comercializadora Andina S.A.S.
-- ============================================================

-- Vista: Ventas Mensuales Agregadas
-- Optimiza las consultas de series temporales en el Dashboard Gerencial
CREATE OR REPLACE VIEW ventas_mensuales AS
SELECT 
  DATE_TRUNC('month', fecha) as mes,
  region,
  categoria,
  segmento,
  tipo_venta,
  SUM(subtotal_cop) as ventas_totales,
  SUM(margen_total_cop) as margen_total,
  SUM(cantidad) as unidades_vendidas,
  COUNT(DISTINCT cliente_id) as clientes_unicos,
  COUNT(*) as num_ventas,
  AVG(descuento_pct) as descuento_promedio
FROM ventas_andina
GROUP BY DATE_TRUNC('month', fecha), region, categoria, segmento, tipo_venta;

-- Vista: Métricas de Clientes (RFM Simplificado)
-- Facilita análisis de clientes en el Dashboard Comercial
CREATE OR REPLACE VIEW clientes_metricas AS
SELECT 
  c.cliente_id,
  c.nombre_cliente,
  c.nit,
  c.region,
  c.segmento,
  c.tamano_cliente,
  MAX(v.fecha) as fecha_ultima_compra,
  COUNT(v.venta_id) as frecuencia_compras,
  SUM(v.subtotal_cop) as valor_total_ventas,
  SUM(v.margen_total_cop) as margen_total_generado,
  AVG(v.subtotal_cop) as ticket_promedio,
  AVG(v.descuento_pct) as descuento_promedio,
  CURRENT_DATE - MAX(v.fecha) as dias_desde_ultima_compra
FROM clientes_andina c
LEFT JOIN ventas_andina v ON c.cliente_id = v.cliente_id
GROUP BY 
  c.cliente_id, 
  c.nombre_cliente, 
  c.nit,
  c.region, 
  c.segmento, 
  c.tamano_cliente;

-- Vista: Matriz Categoría × Región
-- Optimiza la matriz del Dashboard Comercial
CREATE OR REPLACE VIEW matriz_categoria_region AS
SELECT 
  categoria,
  region,
  SUM(subtotal_cop) as ventas_totales,
  SUM(margen_total_cop) as margen_total,
  CASE 
    WHEN SUM(subtotal_cop) > 0 
    THEN (SUM(margen_total_cop) / SUM(subtotal_cop)) * 100 
    ELSE 0 
  END as margen_porcentaje,
  COUNT(*) as num_ventas,
  SUM(cantidad) as unidades_vendidas
FROM ventas_andina
GROUP BY categoria, region;

-- Vista: Estado de Inventario con Última Venta
-- Facilita análisis de inventario en Dashboard Operativo
CREATE OR REPLACE VIEW inventario_estado AS
SELECT 
  i.producto_id,
  p.sku,
  p.descripcion,
  p.categoria,
  p.subcategoria,
  i.centro_logistico,
  i.stock_unidades,
  i.valor_inventario_cop,
  i.fecha_corte,
  MAX(v.fecha) as fecha_ultima_venta,
  CURRENT_DATE - MAX(v.fecha) as dias_sin_venta,
  COUNT(v.venta_id) as num_ventas_historicas
FROM inventario_andina i
INNER JOIN productos_andina p ON i.producto_id = p.producto_id
LEFT JOIN ventas_andina v ON i.producto_id = v.producto_id
GROUP BY 
  i.producto_id,
  p.sku,
  p.descripcion,
  p.categoria,
  p.subcategoria,
  i.centro_logistico,
  i.stock_unidades,
  i.valor_inventario_cop,
  i.fecha_corte;

-- Vista: Aging de Cartera
-- Facilita análisis de cartera en Dashboard Operativo
CREATE OR REPLACE VIEW cartera_aging AS
SELECT 
  CASE 
    WHEN dias_mora <= 30 THEN '0-30'
    WHEN dias_mora <= 60 THEN '31-60'
    WHEN dias_mora <= 90 THEN '61-90'
    ELSE '>90'
  END as tramo_dias,
  region,
  COUNT(DISTINCT cliente_id) as num_clientes,
  COUNT(*) as num_documentos,
  SUM(monto_factura_cop) as monto_total,
  SUM(saldo_cop) as saldo_total
FROM cartera_andina
GROUP BY 
  CASE 
    WHEN dias_mora <= 30 THEN '0-30'
    WHEN dias_mora <= 60 THEN '31-60'
    WHEN dias_mora <= 90 THEN '61-90'
    ELSE '>90'
  END,
  region;

-- Vista: Clientes Morosos con Detalle
-- Optimiza consultas de clientes morosos
CREATE OR REPLACE VIEW clientes_morosos AS
SELECT 
  c.cliente_id,
  c.nombre_cliente,
  c.nit,
  c.segmento,
  c.region,
  COUNT(car.documento_id) as num_documentos_mora,
  SUM(car.saldo_cop) as saldo_total_mora,
  MAX(car.dias_mora) as max_dias_mora,
  AVG(car.dias_mora) as promedio_dias_mora
FROM clientes_andina c
INNER JOIN cartera_andina car ON c.cliente_id = car.cliente_id
WHERE car.dias_mora > 0
GROUP BY 
  c.cliente_id,
  c.nombre_cliente,
  c.nit,
  c.segmento,
  c.region
ORDER BY saldo_total_mora DESC;

-- Vista: Resumen de Ventas por Ejecutivo
-- Útil para análisis de desempeño comercial
CREATE OR REPLACE VIEW ventas_por_ejecutivo AS
SELECT 
  ejecutivo,
  region,
  DATE_TRUNC('month', fecha) as mes,
  COUNT(DISTINCT cliente_id) as clientes_atendidos,
  COUNT(*) as num_ventas,
  SUM(subtotal_cop) as ventas_totales,
  SUM(margen_total_cop) as margen_total,
  AVG(subtotal_cop) as ticket_promedio,
  AVG(descuento_pct) as descuento_promedio
FROM ventas_andina
WHERE ejecutivo IS NOT NULL
GROUP BY ejecutivo, region, DATE_TRUNC('month', fecha);

-- Vista: Top Productos por Categoría
-- Facilita identificación de productos estrella
CREATE OR REPLACE VIEW top_productos AS
SELECT 
  p.producto_id,
  p.sku,
  p.descripcion,
  p.categoria,
  p.subcategoria,
  p.marca,
  COUNT(v.venta_id) as num_ventas,
  SUM(v.cantidad) as unidades_vendidas,
  SUM(v.subtotal_cop) as ventas_totales,
  SUM(v.margen_total_cop) as margen_total,
  AVG(v.descuento_pct) as descuento_promedio
FROM productos_andina p
LEFT JOIN ventas_andina v ON p.producto_id = v.producto_id
GROUP BY 
  p.producto_id,
  p.sku,
  p.descripcion,
  p.categoria,
  p.subcategoria,
  p.marca
ORDER BY ventas_totales DESC;

-- ============================================================
-- ÍNDICES RECOMENDADOS PARA MEJORAR PERFORMANCE
-- ============================================================

-- Índices en ventas_andina
CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas_andina(fecha);
CREATE INDEX IF NOT EXISTS idx_ventas_cliente ON ventas_andina(cliente_id);
CREATE INDEX IF NOT EXISTS idx_ventas_producto ON ventas_andina(producto_id);
CREATE INDEX IF NOT EXISTS idx_ventas_region ON ventas_andina(region);
CREATE INDEX IF NOT EXISTS idx_ventas_categoria ON ventas_andina(categoria);

-- Índices en inventario_andina
CREATE INDEX IF NOT EXISTS idx_inventario_producto ON inventario_andina(producto_id);
CREATE INDEX IF NOT EXISTS idx_inventario_centro ON inventario_andina(centro_logistico);
CREATE INDEX IF NOT EXISTS idx_inventario_fecha ON inventario_andina(fecha_corte);

-- Índices en cartera_andina
CREATE INDEX IF NOT EXISTS idx_cartera_cliente ON cartera_andina(cliente_id);
CREATE INDEX IF NOT EXISTS idx_cartera_mora ON cartera_andina(dias_mora);
CREATE INDEX IF NOT EXISTS idx_cartera_vencimiento ON cartera_andina(fecha_vencimiento);

-- Índices en clientes_andina
CREATE INDEX IF NOT EXISTS idx_clientes_region ON clientes_andina(region);
CREATE INDEX IF NOT EXISTS idx_clientes_segmento ON clientes_andina(segmento);

-- ============================================================
-- FUNCIONES ÚTILES
-- ============================================================

-- Función para calcular días de inventario
CREATE OR REPLACE FUNCTION calcular_dias_inventario(
  p_valor_inventario NUMERIC,
  p_dias_periodo INTEGER DEFAULT 30
)
RETURNS NUMERIC AS $$
DECLARE
  v_ventas_diarias NUMERIC;
BEGIN
  SELECT 
    COALESCE(SUM(subtotal_cop) / p_dias_periodo, 1)
  INTO v_ventas_diarias
  FROM ventas_andina
  WHERE fecha >= CURRENT_DATE - p_dias_periodo;
  
  RETURN p_valor_inventario / v_ventas_diarias;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener segmento RFM de un cliente
CREATE OR REPLACE FUNCTION obtener_segmento_rfm(
  p_dias_recencia INTEGER,
  p_frecuencia INTEGER,
  p_valor_monetario NUMERIC
)
RETURNS TEXT AS $$
BEGIN
  -- Lógica simplificada de segmentación RFM
  IF p_dias_recencia <= 30 AND p_frecuencia >= 10 AND p_valor_monetario >= 10000000 THEN
    RETURN 'Estrella';
  ELSIF p_dias_recencia <= 60 AND p_frecuencia >= 5 AND p_valor_monetario >= 5000000 THEN
    RETURN 'Leal';
  ELSIF p_dias_recencia > 90 AND p_frecuencia >= 5 THEN
    RETURN 'En Riesgo';
  ELSIF p_dias_recencia <= 60 AND p_frecuencia < 5 THEN
    RETURN 'Prometedor';
  ELSE
    RETURN 'Dormido';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- COMENTARIOS
-- ============================================================

COMMENT ON VIEW ventas_mensuales IS 'Ventas agregadas por mes para análisis de tendencias';
COMMENT ON VIEW clientes_metricas IS 'Métricas RFM por cliente para análisis comercial';
COMMENT ON VIEW matriz_categoria_region IS 'Matriz de ventas cruzada por categoría y región';
COMMENT ON VIEW inventario_estado IS 'Estado completo del inventario con última venta';
COMMENT ON VIEW cartera_aging IS 'Aging de cartera por tramos de días de mora';
COMMENT ON VIEW clientes_morosos IS 'Clientes con saldo en mora ordenados por monto';
