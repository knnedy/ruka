import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/files/[...key]/route";
import { deleteUpload, getUploadUrl, uploadImage } from "@/server/services/uploads";
import { createMember } from "./support/factories";

async function png(width: number, height: number, exif = false) {
  let img = sharp({ create: { width, height, channels: 3, background: "#d43c14" } }).png();
  if (exif) img = img.withExif({ IFD0: { Copyright: "Secret GPS place" } });
  return img.toBuffer();
}

const file = (bytes: Buffer, type = "image/png") => ({ type, size: bytes.length, bytes });

async function fetchFile(url: string) {
  const key = url.replace("/api/files/", "").split("/");
  return GET(new Request(`http://x${url}`), { params: Promise.resolve({ key }) });
}

describe("uploading images", () => {
  it("crops avatars to a square, re-encodes to WebP and drops metadata", async () => {
    const { actor } = await createMember();
    const result = await uploadImage(actor, { purpose: "avatar", file: file(await png(1200, 800, true)) });
    expect(result).toMatchObject({ width: 400, height: 400 });

    const res = await fetchFile(result.url);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/webp");
    const meta = await sharp(Buffer.from(await res.arrayBuffer())).metadata();
    expect(meta).toMatchObject({ format: "webp", width: 400, height: 400 });
    expect(meta.exif).toBeUndefined();
  });

  it("never enlarges images that only need to fit", async () => {
    const { actor } = await createMember();
    expect(await uploadImage(actor, { purpose: "block_image", file: file(await png(300, 200)) })).toMatchObject({ width: 300, height: 200 });
  });

  it("refuses SVG, files that aren't images, and oversized files", async () => {
    const { actor } = await createMember();
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    await expect(uploadImage(actor, { purpose: "avatar", file: file(svg, "image/svg+xml") })).rejects.toMatchObject({ message: "Use a PNG, JPEG or WebP image." });
    await expect(uploadImage(actor, { purpose: "avatar", file: file(Buffer.from("not really a png")) })).rejects.toMatchObject({ message: "That file isn't a readable image." });
    await expect(uploadImage(actor, { purpose: "avatar", file: { type: "image/png", size: 6 * 1024 * 1024, bytes: await png(10, 10) } })).rejects.toMatchObject({ message: "Use an image under 5 MB." });
  });

  it("keeps uploads inside their Workspace and deletes the file too", async () => {
    const owner = await createMember();
    const other = await createMember();
    const result = await uploadImage(owner.actor, { purpose: "cover", file: file(await png(1600, 600)) });
    expect(await getUploadUrl(other.actor.workspaceId, result.id)).toBeNull();
    expect(await getUploadUrl(owner.actor.workspaceId, result.id)).toBe(result.url);

    await deleteUpload(other.actor, result.id);
    expect((await fetchFile(result.url)).status).toBe(200);
    await deleteUpload(owner.actor, result.id);
    expect((await fetchFile(result.url)).status).toBe(404);
  });

  it("serves nothing for keys outside the expected shape", async () => {
    const res = await GET(new Request("http://x/api/files/../../etc/passwd"), { params: Promise.resolve({ key: ["..", "..", "etc", "passwd"] }) });
    expect(res.status).toBe(404);
  });
});
