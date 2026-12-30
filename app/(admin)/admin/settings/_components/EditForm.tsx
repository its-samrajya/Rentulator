"use client";

import { updateSettings } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { useState, useTransition } from "react";
import { toast } from "react-toastify";

interface Props {
  settings: {
    electricRate: number;
    dueDate: number;
    landlordName: string;
    landlordPhone: string;
    updatedAt: Date | null;
  };
}

// Some Nepali months have only 29 days
const DUE_DAYS = Array.from({ length: 29 }, (_, i) => i + 1);

export const EditForm = ({ settings }: Props) => {
  const [electricRate, setElectricRate] = useState(
    String(settings.electricRate),
  );
  const [dueDate, setDueDate] = useState(settings.dueDate);
  const [landlordName, setLandlordName] = useState(settings.landlordName);
  const [landlordPhone, setLandlordPhone] = useState(settings.landlordPhone);
  const [isPending, startTransition] = useTransition();

  const isDirty =
    Number(electricRate) !== settings.electricRate ||
    dueDate !== settings.dueDate ||
    landlordName !== settings.landlordName ||
    landlordPhone !== settings.landlordPhone;

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateSettings({
        electricRate: Number(electricRate),
        dueDate,
        landlordName,
        landlordPhone,
      });
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  return (
    <Card className="gap-0 rounded-xl border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">Edit Settings</h2>

      <section className="mt-5 border-b border-slate-100 pb-5 sm:mt-6 sm:pb-6">
        <h3 className="text-sm font-semibold text-slate-900">Electricity</h3>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="max-w-md">
            <Label htmlFor="electricRate">Rate per unit (Rs)</Label>
          </div>
          <Input
            id="electricRate"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={electricRate}
            onChange={(event) => setElectricRate(event.target.value)}
            aria-describedby="electricRate-help"
            disabled={isPending}
            className="w-full font-medium tabular-nums sm:w-32"
          />
        </div>
      </section>

      <section className="border-b border-slate-100 py-5 sm:py-6">
        <h3 className="text-sm font-semibold text-slate-900">Billing</h3>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="max-w-md">
            <Label id="dueDate-label">Rent due on day</Label>
          </div>
          <Select
            value={String(dueDate)}
            onValueChange={(value) => setDueDate(Number(value))}
            disabled={isPending}
          >
            <SelectTrigger
              id="dueDate"
              aria-labelledby="dueDate-label"
              aria-describedby="dueDate-help"
              className="w-full font-medium tabular-nums sm:w-32"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DUE_DAYS.map((day) => (
                <SelectItem key={day} value={String(day)}>
                  {day}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      <section className="py-5 sm:py-6">
        <h3 className="text-sm font-semibold text-slate-900">
          Landlord contact
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Tenants see this on their home page. Leave both empty to hide it.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <Label htmlFor="landlordName">Name</Label>
          <Input
            id="landlordName"
            type="text"
            maxLength={100}
            value={landlordName}
            onChange={(event) => setLandlordName(event.target.value)}
            disabled={isPending}
            className="w-full font-medium sm:w-64"
          />
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <Label htmlFor="landlordPhone">WhatsApp number</Label>
          <Input
            id="landlordPhone"
            type="tel"
            maxLength={20}
            placeholder="98XXXXXXXX"
            value={landlordPhone}
            onChange={(event) => setLandlordPhone(event.target.value)}
            disabled={isPending}
            className="w-full font-medium tabular-nums sm:w-64"
          />
        </div>
      </section>

      <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
        <Button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || isPending}
          className="w-full cursor-pointer disabled:cursor-not-allowed sm:w-auto"
        >
          {isPending ? "Saving..." : "Save changes"}
        </Button>
        {settings.updatedAt ? (
          <p className="text-xs text-slate-500">
            Last updated: {formatNepaliDate(settings.updatedAt, "DD MMMM YYYY")}
          </p>
        ) : (
          <p className="text-xs text-slate-500">Never updated</p>
        )}
      </div>
    </Card>
  );
};
