"use client";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NEPALI_MONTH_NAMES } from "@/utils/nepaliDate";

interface Props {
  years: number[];
  year: number;
  month: number;
}

const InvoiceFilters = ({ years, year, month }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const navigate = (key: "year" | "month", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(key, value);
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <Select value={String(year)} onValueChange={(v) => navigate("year", v)}>
        <SelectTrigger aria-label="Year" className="flex-1 sm:w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={String(month)}
        onValueChange={(v) => navigate("month", v)}
      >
        <SelectTrigger aria-label="Month" className="flex-1 sm:w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {NEPALI_MONTH_NAMES.map((name, index) => (
            <SelectItem key={name} value={String(index + 1)}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default InvoiceFilters;
