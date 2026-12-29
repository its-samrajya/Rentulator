"use client";
import { generateAllInvoice } from "@/actions/invoice/generateAllInvoice";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTransition } from "react";
import { toast } from "react-toastify";

const GenerateButton = () => {
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    startTransition(async () => {
      try {
        const result = await generateAllInvoice();
        if (!result.success) {
          toast.error(result.message, { position: "top-center" });
          return;
        }

        const { created, failed } = result.data;
        if (failed.length === 0) {
          toast.success(result.message, { position: "top-center" });
          return;
        }

        // Stays open until closed, so the names can be read
        const showFailures = created === 0 ? toast.error : toast.warning;
        showFailures(
          <div>
            <p>{result.message}</p>
            <ul className="mt-1 list-disc pl-4 text-sm">
              {failed.map(({ tenantId, name, reason }) => (
                <li key={tenantId}>
                  {name}: {reason}
                </li>
              ))}
            </ul>
          </div>,
          { position: "top-center", autoClose: false },
        );
      } catch (error) {
        console.error("Failed to execute generateAllInvoice:", error);
        toast.error("Unable to process your request. Please try again.", {
          position: "top-center",
        });
      }
    });
  };

  return (
    <Button
      className={cn(
        "cursor-pointer text-base bg-primary",
        isPending && "bg-gray-400 hover:bg-gray-500",
      )}
      size="lg"
      disabled={isPending}
      onClick={handleGenerate}
    >
      {isPending ? "Generating..." : "Generate All invoice"}
    </Button>
  );
};
export default GenerateButton;
