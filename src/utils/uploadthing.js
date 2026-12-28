import { genUploader } from "uploadthing/client";
import { getEncryptedItem, AUTH_STORAGE_KEY } from "./storage";

export const uploadToUploadThing = async (file) => {
	if (!file) {
		throw new Error("No file provided for upload");
	}

	const uploader = genUploader({
		url: `${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/uploadthing`,
	});

	const [result] = await uploader.uploadFiles("imageUploader", {
		files: [file],
		headers: () => {
			const session = getEncryptedItem(AUTH_STORAGE_KEY);
			return session?.token
				? { Authorization: `Bearer ${session.token}` }
				: {};
		},
	});

	if (!result?.ufsUrl) {
		throw new Error(result?.error?.message || "UploadThing upload failed");
	}

	return {
		url: result.ufsUrl,
		public_id: result.key,
		type: file.type,
	};
};

export default uploadToUploadThing;
