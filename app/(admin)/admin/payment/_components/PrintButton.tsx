"use client";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

const PrintButton = () => {
  return (
    <div className="mt-6 print:hidden">
      <Button onClick={() => window.print()} className="w-full">
        <Printer />
        Print Receipt
      </Button>
    </div>
  );
};
export default PrintButton;
