import { Card } from "./Card";
import { LucideIcon } from "lucide-react";

export function StatCard({
  title,
  value,
  icon: Icon,
  change,
  color = "blue",
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  color?: "blue" | "green" | "purple" | "orange" | "red" | "cyan";
}) {
  const colors = {
    blue: "text-blue-400 bg-blue-500/10",
    green: "text-green-400 bg-green-500/10",
    purple: "text-purple-400 bg-purple-500/10",
    orange: "text-orange-400 bg-orange-500/10",
    red: "text-red-400 bg-red-500/10",
    cyan: "text-cyan-400 bg-cyan-500/10",
  };

  return (
    <Card>
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-white mt-1">
              {typeof value === "number" ? value.toLocaleString() : value}
            </p>
            {change && (
              <p className="text-xs text-green-400 mt-1">{change}</p>
            )}
          </div>
          <div className={`p-3 rounded-lg ${colors[color]}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </div>
    </Card>
  );
}
