"use client";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { formatNepaliDate } from "@/utils/nepaliDate";
import Link from "next/link";

interface Props {
	payments: {
		id: string;
		amount: number;
		paidAt: Date;
		note: string | null;
	}[];
}

export default function RecentPayments({ payments }: Props) {
	return (
		<SectionCard>
			<SectionHeader
				title="Recent Payments"
				description="Your latest payments"
				action={
					<Link
						href="/payments"
						aria-label="View all payments"
						className="text-sm font-medium text-link hover:underline"
					>
						View all
					</Link>
				}
			/>

			{payments.length === 0 ? (
				<p className="px-4 py-10 text-center text-sm text-muted-foreground">
					No recent payments to show.
				</p>
			) : (
				<ul className="max-h-80 divide-y overflow-y-auto">
					{payments.map((payment) => (
						<li
							key={payment.id}
							className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
						>
							<div className="min-w-0">
								<p className="truncate text-sm font-medium">
									{payment.note || "online"}
								</p>
								<p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
									{formatNepaliDate(payment.paidAt)}
								</p>
							</div>
							<p className="shrink-0 text-sm font-medium text-success tabular-nums">
								+ {payment.amount.toLocaleString()}
							</p>
						</li>
					))}
				</ul>
			)}
		</SectionCard>
	);
}
