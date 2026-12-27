"use client";

import { checkEsewaPayment } from "@/actions/esewa/paymentIntent";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "react-toastify";

export const CheckPaymentButton = ({ intentId }: { intentId: string }) => {
  const [isChecking, setIsChecking] = useState(false);

  const handleCheck = async () => {
    setIsChecking(true);
    try {
      const result = await checkEsewaPayment(intentId);
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
    } catch {
      toast.error("Could not check this payment. Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Button
      onClick={handleCheck}
      disabled={isChecking}
      size="sm"
      variant="outline"
      className="cursor-pointer"
    >
      {isChecking ? "Checking..." : "Check with eSewa"}
    </Button>
  );
};
