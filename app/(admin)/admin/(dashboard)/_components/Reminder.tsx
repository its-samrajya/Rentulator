import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { InvoiceStatusBadge } from "@/components/shared/status-badge";
import { getAttentionInvoices } from "@/lib/queries/invoice";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { getInvoiceMeta } from "@/utils/getInvoiceUtils";
import Link from "next/link";

const Reminder = async () => {
	const invoices = await getAttentionInvoices();

	return (
		<SectionCard>
			<SectionHeader
				title="Needs Attention"
				description="Invoices awaiting payment or action"
				action={
					<Link
						href="/admin/invoice"
						className="text-sm font-medium text-link hover:underline"
					>
						View all
					</Link>
				}
			/>

			<div className="max-h-140 overflow-auto">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className="sm:pl-6">Tenant</TableHead>
							<TableHead className="text-right">Due (Rs.)</TableHead>
							<TableHead>Due Date</TableHead>
							<TableHead className="sm:pr-6">Status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{invoices.length === 0 ? (
							<TableRow className="hover:bg-transparent">
								<TableCell
									colSpan={4}
									className="py-10 text-center text-muted-foreground"
								>
									No invoices need attention right now.
								</TableCell>
							</TableRow>
						) : (
							invoices.map((info) => {
								const { due, daysLate, isOverdue } = getInvoiceMeta(info);
								return (
									<TableRow key={info.id}>
										<TableCell className="font-medium sm:pl-6">
											{info.tenant.name}
										</TableCell>
										<TableCell className="text-right font-medium tabular-nums">
											{due.toLocaleString()}
										</TableCell>
										<TableCell className="text-muted-foreground tabular-nums">
											<div>{formatNepaliDate(info.dueDate)}</div>
											{isOverdue && (
												<div className="text-xs font-medium text-danger">
													{daysLate} {daysLate === 1 ? "day" : "days"} late
												</div>
											)}
										</TableCell>
										<TableCell className="sm:pr-6">
											<InvoiceStatusBadge
												status={info.status}
												isOverdue={isOverdue}
											/>
										</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</div>
		</SectionCard>
	);
};

export default Reminder;
