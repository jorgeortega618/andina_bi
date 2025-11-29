import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency, formatPercent, formatNumber } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: number;
  format?: "currency" | "percent" | "number";
  change?: number;
  icon?: React.ReactNode;
  loading?: boolean;
}

export function KPICard({
  title,
  value,
  format = "currency",
  change,
  icon,
  loading = false,
}: KPICardProps) {
  const formatValue = (val: number) => {
    switch (format) {
      case "currency":
        return formatCurrency(val);
      case "percent":
        return formatPercent(val);
      case "number":
        return formatNumber(val);
      default:
        return val.toString();
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
        ) : (
          <>
            <div className="text-2xl font-bold">{formatValue(value)}</div>
            {change !== undefined && (
              <div className="flex items-center text-xs mt-1">
                {change >= 0 ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                    <span className="text-green-600">
                      +{formatPercent(Math.abs(change))}
                    </span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                    <span className="text-red-600">
                      -{formatPercent(Math.abs(change))}
                    </span>
                  </>
                )}
                <span className="text-gray-500 ml-1">vs mes anterior</span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
