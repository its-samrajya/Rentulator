"use client";

import { createEsewaCheckoutSession } from "@/actions/esewa/checkout";
import { Button } from "@/components/ui/button";
import { submitToEsewa } from "@/lib/esewa/submitToEsewa";
import { useState } from "react";
import { toast } from "react-toastify";

interface Props {
  invoiceId: string;
}

export const PayButton = ({ invoiceId }: Props) => {
  const [isPaying, setIsPaying] = useState(false);
  const handlePay = async () => {
    setIsPaying(true);
    try {
      const result = await createEsewaCheckoutSession(invoiceId);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success("Redirecting to esewa....");
      submitToEsewa(result.data.amount, result.data.esewaConfig);
    } catch (error) {
      console.log("Payment error", error);
      toast.error("Payment failed");
    } finally {
      setIsPaying(false);
    }
  };
  return (
    <Button
      onClick={handlePay}
      disabled={isPaying}
      size="sm"
      className="h-11 rounded-lg px-4 font-medium shadow-none lg:h-9"
    >
      {isPaying ? "Processing..." : "Pay now"}
    </Button>
  );
};
