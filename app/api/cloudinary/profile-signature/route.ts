import {NextResponse} from "next/server";
import {requireApiUser} from "@/lib/api-auth";
import {cloudinary} from "@/lib/cloudinary";
import {env} from "@/lib/env";

const allowedFolder = /^[a-zA-Z0-9/_-]+$/;

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const payload = (await request.json().catch(() => ({}))) as {folder?: string};
  const requestedFolder = payload.folder?.trim();
  const baseFolder = requestedFolder && allowedFolder.test(requestedFolder)
    ? requestedFolder
    : "lavender-bean/avatars";
  const folder = `${baseFolder}/${auth.user.id}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const apiSecret = env.CLOUDINARY_API_SECRET.trim();
  const apiKey = env.CLOUDINARY_API_KEY.trim();
  const cloudName = env.CLOUDINARY_CLOUD_NAME.trim();

  const signature = cloudinary.utils.api_sign_request(
    {
      folder,
      timestamp,
    },
    apiSecret,
  );

  return NextResponse.json({
    signature,
    timestamp,
    folder,
    apiKey,
    cloudName,
  });
}
