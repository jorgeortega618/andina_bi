"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DashboardFilters } from "@/lib/types";

interface FiltersProps {
  filters: DashboardFilters;
  onFilterChange: (filters: DashboardFilters) => void;
  showCategoria?: boolean;
  showCentroLogistico?: boolean;
}

const REGIONES = [
  "Todas",
  "Caribe",
  "Pacífico",
  "Eje Cafetero",
  "Santanderes",
  "Llanos",
];

const SEGMENTOS = [
  "Todos",
  "Constructora",
  "Taller Automotriz",
  "Industria",
  "Retail",
];

const CATEGORIAS = [
  "Todas",
  "Lubricantes",
  "Filtros",
  "Repuestos",
  "Herramientas",
  "Accesorios",
];

export function Filters({
  filters,
  onFilterChange,
  showCategoria = false,
  showCentroLogistico = false,
}: FiltersProps) {
  const handleChange = (key: keyof DashboardFilters, value: string) => {
    const newFilters = { ...filters };
    if (value === "Todas" || value === "Todos" || value === "") {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }
    onFilterChange(newFilters);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-white rounded-lg shadow mb-6">
      <div className="space-y-2">
        <Label htmlFor="startDate">Fecha Inicio</Label>
        <Input
          id="startDate"
          type="date"
          value={filters.startDate || ""}
          onChange={(e) => handleChange("startDate", e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="endDate">Fecha Fin</Label>
        <Input
          id="endDate"
          type="date"
          value={filters.endDate || ""}
          onChange={(e) => handleChange("endDate", e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="region">Región</Label>
        <Select
          value={filters.region || "Todas"}
          onValueChange={(value) => handleChange("region", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar región" />
          </SelectTrigger>
          <SelectContent>
            {REGIONES.map((region) => (
              <SelectItem key={region} value={region}>
                {region}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="segmento">Segmento</Label>
        <Select
          value={filters.segmento || "Todos"}
          onValueChange={(value) => handleChange("segmento", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar segmento" />
          </SelectTrigger>
          <SelectContent>
            {SEGMENTOS.map((segmento) => (
              <SelectItem key={segmento} value={segmento}>
                {segmento}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {showCategoria && (
        <div className="space-y-2">
          <Label htmlFor="categoria">Categoría</Label>
          <Select
            value={filters.categoria || "Todas"}
            onValueChange={(value) => handleChange("categoria", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar categoría" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIAS.map((categoria) => (
                <SelectItem key={categoria} value={categoria}>
                  {categoria}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {showCentroLogistico && (
        <div className="space-y-2">
          <Label htmlFor="centro">Centro Logístico</Label>
          <Select
            value={filters.centroLogistico || "Todos"}
            onValueChange={(value) => handleChange("centroLogistico", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar centro" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos</SelectItem>
              <SelectItem value="Bogotá">Bogotá</SelectItem>
              <SelectItem value="Medellín">Medellín</SelectItem>
              <SelectItem value="Cali">Cali</SelectItem>
              <SelectItem value="Barranquilla">Barranquilla</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
