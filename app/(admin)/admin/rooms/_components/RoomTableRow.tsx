"use client";

import { useState } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { getAllRoomsType, onlyGetAllMetersType } from "@/lib/types";
import { DropDownForRooms } from "./DropDownForRooms";
import { EditRoomForm } from "./EditRoomForm";
import { formatNepaliDate } from "@/utils/nepaliDate";

interface Props {
	room: getAllRoomsType;
	meters: onlyGetAllMetersType;
}

export function RoomTableRow({ room, meters }: Props) {
	const [editOpen, setEditOpen] = useState(false);

	return (
		<TableRow>
			<TableCell className="font-medium tabular-nums">
				{room.roomNumber}
			</TableCell>
			<TableCell className="text-muted-foreground">{room.floor}</TableCell>
			<TableCell className="text-right font-medium tabular-nums">
				{room.price.toLocaleString()}
			</TableCell>
			<TableCell>
				{room.occupancies.some((occupancy) => occupancy.moveOutDate === null) ? (
					<StatusBadge tone="paid">Occupied</StatusBadge>
				) : (
					<StatusBadge>Vacant</StatusBadge>
				)}
			</TableCell>
			<TableCell className="font-mono text-[13px] text-muted-foreground">
				{room.electricMeter.meterNumber}
			</TableCell>
			<TableCell className="text-muted-foreground tabular-nums">
				{formatNepaliDate(room.updatedAt)}
			</TableCell>
			<TableCell className="py-2 text-right">
				<DropDownForRooms onEditClick={() => setEditOpen(true)} />
			</TableCell>

			<EditRoomForm
				meters={meters}
				roomId={room.id}
				currentPrice={room.price}
				currentMeterId={room.meterId}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>
		</TableRow>
	);
}
