# Andina BI Dashboard

Aplicación web de Business Intelligence para Comercializadora Andina S.A.S. desarrollada con Next.js, TypeScript, Supabase y Tailwind CSS.

## 🚀 Características

### Dashboards Implementados

1. **Dashboard Gerencial** - Visión estratégica del negocio
   - KPIs: Ventas Totales, Margen Bruto, Inventario Total, Cartera en Mora
   - Gráfico de series temporales: Ventas y Margen Mensual
   - Gráfico de pastel: Ventas por Tipo de Venta
   - Gráfico de barras apiladas: Ventas por Categoría y Región

2. **Dashboard Comercial** - Análisis de ventas y clientes
   - KPIs: Ticket Promedio, Frecuencia de Compra, Margen Promedio, Clientes Activos
   - Tabla: Top 20 Clientes por Ventas
   - Gráfico de dispersión: Descuento vs Margen
   - Matriz interactiva: Categoría × Región

3. **Dashboard Operativo** - Gestión de inventario y cartera
   - KPIs: Días de Inventario, SKUs en Riesgo, Cartera Total, Cartera en Mora
   - Tabla: Top 50 Inventarios por Valor
   - Gráfico de barras: Aging de Cartera
   - Tabla: Top 20 Clientes Morosos

### Características Técnicas

- ✅ Autenticación con Supabase Auth
- ✅ Filtros dinámicos (fecha, región, segmento, categoría, centro logístico)
- ✅ Gráficos interactivos con Recharts
- ✅ Tablas responsivas con ordenamiento
- ✅ Diseño moderno con Tailwind CSS y shadcn/ui
- ✅ TypeScript para type safety
- ✅ App Router de Next.js 14

## 📋 Requisitos Previos

- Node.js 18.x o superior
- npm o yarn
- Cuenta de Supabase con base de datos configurada
- Las siguientes tablas en Supabase:
  - `clientes_andina`
  - `productos_andina`
  - `ventas_andina`
  - `inventario_andina`
  - `cartera_andina`
  - `importaciones_andina`

## 🛠️ Instalación

### 1. Clonar el proyecto

```bash
cd andina_project
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
NEXT_PUBLIC_SUPABASE_URL=tu-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-supabase-anon-key
```

**¿Dónde obtener estas credenciales?**

1. Ve a tu proyecto en [Supabase](https://app.supabase.com)
2. Ve a Settings → API
3. Copia la URL del proyecto (`NEXT_PUBLIC_SUPABASE_URL`)
4. Copia la clave `anon/public` (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## 🗄️ Configuración de Base de Datos

### Estructura de Tablas

Asegúrate de que tu base de datos Supabase tenga las siguientes tablas con sus respectivas columnas:

#### clientes_andina
```sql
- cliente_id (text, primary key)
- nombre_cliente (text)
- nit (text)
- segmento (text)
- region (text)
- ciudad (text)
- fecha_alta (date)
- tamano_cliente (text)
- estado (text)
```

#### productos_andina
```sql
- producto_id (text, primary key)
- sku (text)
- categoria (text)
- subcategoria (text)
- marca (text)
- descripcion (text)
- unidad_medida (text)
- origen (text)
- costo_usd_base (numeric)
- precio_lista_cop (numeric)
```

#### ventas_andina
```sql
- venta_id (text, primary key)
- fecha (date)
- cliente_id (text)
- producto_id (text)
- region (text)
- ciudad (text)
- segmento (text)
- categoria (text)
- subcategoria (text)
- cantidad (numeric)
- precio_unitario_cop (numeric)
- descuento_pct (numeric)
- subtotal_cop (numeric)
- costo_unitario_est_cop (numeric)
- margen_total_cop (numeric)
- tipo_venta (text)
- ejecutivo (text)
```

#### inventario_andina
```sql
- fecha_corte (date)
- centro_logistico (text)
- producto_id (text)
- categoria (text)
- subcategoria (text)
- stock_unidades (numeric)
- valor_inventario_cop (numeric)
```

#### cartera_andina
```sql
- documento_id (text, primary key)
- cliente_id (text)
- fecha_factura (date)
- fecha_vencimiento (date)
- monto_factura_cop (numeric)
- saldo_cop (numeric)
- estado (text)
- dias_mora (numeric)
- region (text)
- ciudad (text)
```

#### importaciones_andina
```sql
- importacion_id (text, primary key)
- fecha_orden (date)
- fecha_llegada (date)
- proveedor (text)
- pais_origen (text)
- centro_logistico (text)
- trm (numeric)
- costo_mercancia_usd (numeric)
- flete_usd (numeric)
- arancel_cop (numeric)
- otros_costos_cop (numeric)
```

### Vistas SQL Recomendadas (Opcional)

Para mejorar el rendimiento, puedes crear las siguientes vistas en Supabase:

```sql
-- Vista de ventas mensuales
CREATE VIEW ventas_mensuales AS
SELECT 
  DATE_TRUNC('month', fecha) as mes,
  region,
  categoria,
  SUM(subtotal_cop) as ventas_totales,
  SUM(margen_total_cop) as margen_total,
  COUNT(*) as num_ventas
FROM ventas_andina
GROUP BY DATE_TRUNC('month', fecha), region, categoria;

-- Vista de clientes con métricas RFM
CREATE VIEW clientes_rfm AS
SELECT 
  c.cliente_id,
  c.nombre_cliente,
  c.region,
  c.segmento,
  MAX(v.fecha) as ultima_compra,
  COUNT(v.venta_id) as frecuencia,
  SUM(v.subtotal_cop) as valor_total
FROM clientes_andina c
LEFT JOIN ventas_andina v ON c.cliente_id = v.cliente_id
GROUP BY c.cliente_id, c.nombre_cliente, c.region, c.segmento;
```

### Configurar Row Level Security (RLS)

Para producción, habilita RLS en las tablas:

```sql
-- Habilitar RLS en todas las tablas
ALTER TABLE clientes_andina ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos_andina ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas_andina ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventario_andina ENABLE ROW LEVEL SECURITY;
ALTER TABLE cartera_andina ENABLE ROW LEVEL SECURITY;
ALTER TABLE importaciones_andina ENABLE ROW LEVEL SECURITY;

-- Permitir lectura a usuarios autenticados
CREATE POLICY "Allow read for authenticated users" ON clientes_andina
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read for authenticated users" ON productos_andina
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read for authenticated users" ON ventas_andina
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read for authenticated users" ON inventario_andina
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read for authenticated users" ON cartera_andina
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read for authenticated users" ON importaciones_andina
  FOR SELECT TO authenticated USING (true);
```

## 👤 Autenticación

### Crear Usuario de Prueba

1. Ve a tu proyecto en Supabase
2. Ve a Authentication → Users
3. Click en "Add user"
4. Ingresa un email y contraseña
5. Usa esas credenciales para iniciar sesión en la app

### Flujo de Autenticación

1. El usuario accede a `/login`
2. Ingresa email y contraseña
3. Supabase Auth valida las credenciales
4. Si es exitoso, redirecciona a `/dashboard/gerencial`
5. El layout protege todas las rutas `/dashboard/*`

## 🚀 Despliegue en Vercel

### Paso 1: Conectar con Vercel

```bash
# Instalar Vercel CLI (opcional)
npm i -g vercel

# Desplegar
vercel
```

### Paso 2: Configurar Variables de Entorno en Vercel

1. Ve a tu proyecto en [Vercel](https://vercel.com)
2. Ve a Settings → Environment Variables
3. Agrega las siguientes variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Paso 3: Configurar Dominio Personalizado (Opcional)

1. En Vercel, ve a Settings → Domains
2. Agrega tu dominio personalizado
3. Sigue las instrucciones para configurar DNS

### Paso 4: Desplegar Cambios

```bash
git add .
git commit -m "Update"
git push origin main
```

Vercel desplegará automáticamente los cambios.

## 📁 Estructura del Proyecto

```
andina_project/
├── app/
│   ├── dashboard/
│   │   ├── gerencial/
│   │   │   └── page.tsx          # Dashboard Gerencial
│   │   ├── comercial/
│   │   │   └── page.tsx          # Dashboard Comercial
│   │   ├── operativo/
│   │   │   └── page.tsx          # Dashboard Operativo
│   │   └── layout.tsx            # Layout protegido
│   ├── login/
│   │   └── page.tsx              # Página de login
│   ├── globals.css               # Estilos globales
│   ├── layout.tsx                # Layout raíz
│   └── page.tsx                  # Landing page
├── components/
│   ├── dashboard/
│   │   ├── filters.tsx           # Componente de filtros
│   │   ├── kpi-card.tsx          # Tarjeta de KPI
│   │   └── nav.tsx               # Navegación del dashboard
│   └── ui/                       # Componentes de shadcn/ui
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── select.tsx
│       ├── table.tsx
│       └── tabs.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Cliente de Supabase (client-side)
│   │   └── server.ts             # Cliente de Supabase (server-side)
│   ├── types.ts                  # Tipos TypeScript
│   └── utils.ts                  # Utilidades
├── .env.example                  # Ejemplo de variables de entorno
├── .env.local                    # Variables de entorno (no commitear)
├── next.config.js
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## 🎨 Personalización

### Cambiar Colores del Tema

Edita `app/globals.css`:

```css
:root {
  --primary: 221.2 83.2% 53.3%;  /* Azul */
  --secondary: 210 40% 96.1%;     /* Gris claro */
  /* ... otros colores */
}
```

### Agregar Nuevos Filtros

Edita `components/dashboard/filters.tsx` y agrega los selectores que necesites.

### Crear Nuevos Dashboards

1. Crea un nuevo archivo en `app/dashboard/tu-dashboard/page.tsx`
2. Agrega la ruta en `components/dashboard/nav.tsx`

## 🐛 Solución de Problemas

### Error: "Cannot find module '@supabase/supabase-js'"

```bash
npm install @supabase/supabase-js
```

### Error: Las tablas no se encuentran

Verifica que:
1. Las tablas existen en Supabase
2. Los nombres de las tablas coinciden exactamente
3. RLS está configurado correctamente

### Error: No se puede conectar a Supabase

Verifica que:
1. Las variables de entorno están configuradas correctamente
2. La URL y la clave anon son válidas
3. El proyecto de Supabase está activo

### Error: Usuario no puede iniciar sesión

Verifica que:
1. El usuario existe en Supabase Authentication
2. El email está confirmado (o desactiva confirmación de email en Supabase)

## 📊 Mejoras Futuras

- [ ] Exportación de reportes a PDF/Excel
- [ ] Alertas y notificaciones por email
- [ ] Dashboard personalizable por usuario
- [ ] Análisis predictivo con IA
- [ ] Comparación de períodos
- [ ] Drill-down en gráficos
- [ ] Modo oscuro
- [ ] Versión móvil optimizada

## 🤝 Soporte

Para soporte técnico, contacta al equipo de desarrollo.

## 📄 Licencia

Copyright © 2024 Comercializadora Andina S.A.S. Todos los derechos reservados.
