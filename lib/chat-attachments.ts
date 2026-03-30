export interface ChatAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  kind: "image" | "file";
  uploadedAt: string;
}

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export async function readAttachmentsFromFormData(formData: FormData) {
  const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File);

  const attachments: ChatAttachment[] = [];
  for (const file of files) {
    if (!file.size) {
      continue;
    }

    if (file.size > MAX_ATTACHMENT_BYTES) {
      throw new Error(`${file.name} exceeds the 5MB upload limit`);
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const type = file.type || "application/octet-stream";
    const uploadedAt = new Date().toISOString();

    attachments.push({
      id: crypto.randomUUID(),
      name: file.name,
      type,
      size: file.size,
      url: `data:${type};base64,${base64}`,
      kind: type.startsWith("image/") ? "image" : "file",
      uploadedAt,
    });
  }

  return attachments;
}
