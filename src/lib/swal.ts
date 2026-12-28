import Swal from "sweetalert2";

export function toastSuccess(title: string) {
	return Swal.fire({
		toast: true,
		position: "top-end",
		icon: "success",
		title,
		showConfirmButton: false,
		timer: 2200,
		background: "#111827",
		color: "#e5e7eb",
	});
}

export function toastError(title: string) {
	return Swal.fire({
		toast: true,
		position: "top-end",
		icon: "error",
		title,
		showConfirmButton: false,
		timer: 3000,
		background: "#111827",
		color: "#e5e7eb",
	});
}

export async function confirmDelete(text = "Data yang dihapus tidak dapat dikembalikan."): Promise<boolean> {
	const res = await Swal.fire({
		title: "Yakin ingin menghapus?",
		text,
		icon: "warning",
		showCancelButton: true,
		confirmButtonColor: "#dc2626",
		cancelButtonColor: "#374151",
		confirmButtonText: "Ya, hapus!",
		cancelButtonText: "Batal",
		background: "#111827",
		color: "#e5e7eb",
	});
	return res.isConfirmed;
}
