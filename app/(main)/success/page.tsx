import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { verifyEsewaPayment } from "@/lib/esewa/verifyEsewaPayment";
import type { SettleResult } from "@/lib/esewa/settlePaymentIntent";

interface SuccessPageProps {
  searchParams: Promise<{ method?: string; data?: string }>;
}

export const metadata: Metadata = {
  title: "Payment Status",
};

const RESULT_VIEW = {
  completed: {
    Icon: CheckCircle,
    iconClass:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    titleClass: "text-emerald-700 dark:text-emerald-300",
    title: "Payment Successful!",
    message:
      "Thank you for your payment. Your transaction has been completed successfully.",
  },
  unconfirmed: {
    Icon: Clock,
    iconClass:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    titleClass: "text-amber-700 dark:text-amber-300",
    title: "Payment Not Confirmed Yet",
    message:
      "We couldn't confirm your payment with eSewa yet. Please don't pay again. Contact your landlord, who can check it for you.",
  },
  notFound: {
    Icon: XCircle,
    iconClass:
      "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
    titleClass: "text-rose-700 dark:text-rose-300",
    title: "Payment Not Found",
    message:
      "We couldn't find this payment. If money left your eSewa account, please contact your landlord.",
  },
};

const getView = (result: SettleResult) => {
  if (result === "COMPLETED") return RESULT_VIEW.completed;
  if (result === "UNKNOWN") return RESULT_VIEW.notFound;
  return RESULT_VIEW.unconfirmed;
};

export default async function PaymentSuccess({
  searchParams,
}: SuccessPageProps) {
  const { data } = await searchParams;

  const result = data ? await verifyEsewaPayment(data) : "UNKNOWN";
  const { Icon, iconClass, titleClass, title, message } = getView(result);

  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] items-center justify-center px-4 py-10 sm:px-6 lg:min-h-[calc(100svh-4rem)] lg:py-16">
      <Card className="w-full max-w-md gap-0 rounded-2xl border-border/70 bg-card p-6 text-center shadow-sm sm:p-8">
        <CardHeader className="p-0">
          <div
            className={cn(
              "mx-auto flex size-16 items-center justify-center rounded-full",
              iconClass,
            )}
          >
            <Icon className="size-8" aria-hidden="true" />
          </div>
          <CardTitle
            className={cn(
              "mt-5 text-balance text-2xl font-semibold tracking-tight",
              titleClass,
            )}
          >
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-3 p-0">
          <p className="text-pretty text-sm leading-6 text-muted-foreground">
            {message}
          </p>
        </CardContent>
        <CardFooter className="mt-8 flex flex-col gap-4 p-0">
          <Button variant="outline" asChild className="h-11 w-full rounded-xl">
            <Link href="/">Return to Home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
