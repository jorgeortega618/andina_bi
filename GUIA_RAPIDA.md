# 🚀 Guía Rápida - Andina BI Dashboard

## Inicio Rápido en 5 Pasos

### 1️⃣ Instalar Dependencias
```bash
npm install
```

### 2️⃣ Configurar Variables de Entorno
Crear archivo `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon
```

### 3️⃣ Iniciar Aplicación
```bash
npm run dev
```
Abrir [http://localhost:3000](http://localhost:3000)

### 4️⃣ Crear Usuario en Supabase
1. Ir a tu proyecto Supabase → Authentication → Users
2. Agregar usuario con email y contraseña
3. Usar esas credenciales para login

### 5️⃣ Disfrutar de los Dashboards
- **Gerencial**: `/dashboard/gerencial`
- **Comercial**: `/dashboard/comercial`
- **Operativo**: `/dashboard/operativo`

---

## 📊 Funcionalidades por Dashboard

### Dashboard Gerencial
**Objetivo**: Visión ejecutiva del negocio

**KPIs Disponibles**:
- Ventas Totales
- Margen Bruto (COP y %)
- Inventario Total
- Cartera en Mora

**Gráficos**:
- Serie temporal de ventas y margen mensual
- Distribución de ventas por tipo (contado/crédito)
- Ventas por categoría y región (barras apiladas)

**Filtros**:
- Rango de fechas
- Región
- Segmento

---

### Dashboard Comercial
**Objetivo**: Análisis profundo de ventas y clientes

**KPIs Disponibles**:
- Ticket Promedio
- Frecuencia de Compra
- Margen Promedio %
- Clientes Activos

**Tablas y Gráficos**:
- Top 20 clientes por ventas (sorteable)
- Matriz categoría × región
- Gráfico de dispersión: Descuento vs Margen

**Filtros**:
- Rango de fechas
- Región
- Segmento
- Categoría

**Insight Clave**: Identifica qué descuentos destruyen margen

---

### Dashboard Operativo
**Objetivo**: Control de inventario y riesgo de cartera

**KPIs Disponibles**:
- Días de Inventario
- SKUs en Riesgo (sin ventas 90+ días)
- Cartera Total
- Cartera en Mora

**Tablas y Gráficos**:
- Top 50 inventarios por valor
- Aging de cartera (0-30, 31-60, 61-90, >90 días)
- Top 20 clientes morosos

**Filtros**:
- Rango de fechas
- Región
- Categoría
- Centro Logístico

**Alertas Visuales**: 
- Productos sin ventas >90 días (rojo)
- Clientes con mora >90 días (rojo)

---

## 🎯 Casos de Uso

### Para el Gerente General
1. Abrir **Dashboard Gerencial**
2. Ver KPIs principales
3. Filtrar por región de interés
4. Analizar tendencia mensual de ventas vs margen

### Para el Director Comercial
1. Abrir **Dashboard Comercial**
2. Revisar top 20 clientes
3. Identificar clientes con bajo ticket promedio
4. Analizar impacto de descuentos en margen

### Para el Gerente de Operaciones
1. Abrir **Dashboard Operativo**
2. Identificar SKUs en riesgo
3. Revisar clientes con alta mora
4. Gestionar inventario por centro logístico

---

## 🔧 Tips de Uso

### Filtros Avanzados
- **Combinar filtros**: Aplica múltiples filtros simultáneamente
- **Resetear**: Selecciona "Todas" o "Todos" para quitar un filtro
- **Rango de fechas**: Deja vacío para ver todo el histórico

### Tablas Interactivas
- **Ordenar**: Click en el encabezado de columna
- **Scroll**: Las tablas tienen scroll vertical automático
- **Top N**: Mostramos solo los registros más relevantes

### Gráficos
- **Hover**: Pasa el mouse sobre puntos/barras para ver detalles
- **Leyenda**: Click en elementos de leyenda para ocultar/mostrar series
- **Responsive**: Los gráficos se adaptan al tamaño de pantalla

---

## ⚡ Optimización

### Mejorar Rendimiento
Si las consultas son lentas:

1. **Ejecutar vistas SQL** (ver `supabase/views.sql`)
2. **Crear índices** recomendados
3. **Limitar rango de fechas** en filtros

### Datos de Prueba
Para probar sin datos reales:
1. Usar herramientas de generación de datos
2. Importar CSVs de ejemplo
3. La app funciona con datos vacíos (muestra 0s)

---

## 🐛 Problemas Comunes

### "No se muestran datos"
✅ Verificar que las tablas tienen datos en Supabase
✅ Revisar que RLS permite lectura a usuarios autenticados
✅ Confirmar que filtros no están excluyendo todos los datos

### "Error de autenticación"
✅ Verificar variables de entorno en `.env.local`
✅ Confirmar que el usuario existe en Supabase Auth
✅ Revisar que el email está confirmado

### "Gráficos no se renderizan"
✅ Refrescar la página (Ctrl + R)
✅ Limpiar caché del navegador
✅ Verificar que hay datos en el rango de fechas seleccionado

---

## 📱 Navegación Rápida

| Atajo | Acción |
|-------|--------|
| Click en "Andina BI" (logo) | Volver a Dashboard Gerencial |
| Botón "Salir" | Cerrar sesión |
| Navegación superior | Cambiar entre dashboards |

---

## 🚀 Próximos Pasos

### Después de la Instalación:
1. ✅ Importar datos históricos a Supabase
2. ✅ Crear usuarios para cada área (gerencial, comercial, operativa)
3. ✅ Ejecutar vistas SQL para optimización
4. ✅ Configurar RLS para seguridad
5. ✅ Desplegar en Vercel para producción

### Personalizaciones Recomendadas:
- Ajustar colores corporativos en `app/globals.css`
- Agregar logo de la empresa
- Configurar alertas por email
- Integrar con otros sistemas

---

## 📞 Soporte

Para asistencia técnica:
- 📧 Email: soporte@andina.com (ejemplo)
- 📚 Documentación completa: `README.md`
- 🗄️ Scripts SQL: `supabase/views.sql`

---

**¡Listo para analizar datos! 🎉**
