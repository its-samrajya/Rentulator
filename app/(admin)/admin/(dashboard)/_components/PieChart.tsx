"use client";
import { Pie, PieChart } from "recharts";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  rooms: { label: "Rooms" },
  occupied: { label: "Occupied", color: "var(--chart-1)" },
  vacant: { label: "Vacant", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function ChartPieLabel({
  occupied,
  vacant,
}: {
  occupied: number;
  vacant: number;
}) {
  const chartData = [
    { status: "occupied", rooms: occupied, fill: "var(--color-occupied)" },
    { status: "vacant", rooms: vacant, fill: "var(--color-vacant)" },
  ];

  const total = occupied + vacant;
  const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;

  return (
    <SectionCard>
      <SectionHeader title="Occupancy" description="Current room status" />
      <div className="flex items-center gap-6 p-4 sm:p-6">
        <div className="relative size-32 shrink-0">
          <ChartContainer config={chartConfig} className="aspect-square size-32">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={chartData}
                dataKey="rooms"
                nameKey="status"
                innerRadius={46}
                outerRadius={62}
                startAngle={90}
                endAngle={-270}
                strokeWidth={2}
              />
            </PieChart>
          </ChartContainer>
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xl font-semibold tracking-[-0.04em] tabular-nums">
            {occupancyRate}%
          </span>
        </div>
        <dl className="min-w-0 flex-1 space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-chart-1" />
            <dt className="text-muted-foreground">Occupied</dt>
            <dd className="ml-auto font-medium tabular-nums">{occupied}</dd>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-chart-2" />
            <dt className="text-muted-foreground">Vacant</dt>
            <dd className="ml-auto font-medium tabular-nums">{vacant}</dd>
          </div>
          <div className="flex items-center gap-2 border-t pt-2">
            <dt className="text-muted-foreground">Total rooms</dt>
            <dd className="ml-auto font-medium tabular-nums">{total}</dd>
          </div>
        </dl>
      </div>
    </SectionCard>
  );
}
