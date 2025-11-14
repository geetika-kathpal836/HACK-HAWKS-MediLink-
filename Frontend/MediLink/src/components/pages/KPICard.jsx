import { Card, CardContent } from "../ui/card";
import { ArrowUp, ArrowDown } from "lucide-react";

export function KPICard({ title, value, icon: Icon, trend, trendUp, gradient = "from-primary to-secondary" }) {
  return (
    <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardContent className="p-6 relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3 flex-1 min-w-0">
            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{title}</p>
            <p className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
              {value}
            </p>
            {trend && (
              <div className={`flex items-center gap-1.5 text-xs font-bold ${trendUp ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                {trendUp ? (
                  <ArrowUp className="h-4 w-4" />
                ) : (
                  <ArrowDown className="h-4 w-4" />
                )}
                <span>{trend}</span>
              </div>
            )}
          </div>
          
          {/* Icon with Gradient */}
          <div className={`p-4 rounded-xl bg-gradient-to-br ${gradient} shadow-lg group-hover:shadow-2xl group-hover:scale-110 transition-all duration-300 flex-shrink-0`}>
            <Icon className="h-7 w-7 text-white" />
          </div>
        </div>

        {/* Animated Bottom Border */}
        <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r ${gradient} scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />
      </CardContent>
    </Card>
  );
}