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
		<div className="min-h-full w-full bg-slate-100/60">
			<div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
				<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:mb-8">
					<div>
						<h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
							Settings
						</h1>
					</div>
				</div>
				<div className="mt-4">
					<EditForm settings={settings} />
				</div>
			</div>
		</div>
	);
};

export default Settings;
