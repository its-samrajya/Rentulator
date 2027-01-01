import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import type { Metadata } from "next";
import { EditForm } from "./_components/EditForm";
import { getSettings } from "@/lib/queries/setting";
export const metadata: Metadata = {
	title: "Settings",
};

const Settings = async () => {
	const setting = await getSettings();

	const settings = {
		electricRate: setting?.electricRate ?? 0,
		dueDate: setting?.dueDate ?? 5,
		landlordName: setting?.landlordName ?? "",
		landlordPhone: setting?.landlordPhone ?? "",
		updatedAt: setting?.updatedAt ?? null,
	};
	return (
		<PageContainer className="max-w-3xl">
			<PageHeader
				eyebrow="Account"
				title="Settings"
				description="Electricity rate, due date and landlord contact"
			/>
			<EditForm settings={settings} />
		</PageContainer>
	);
};

export default Settings;
