import {NextResponse} from "next/server";
import {cloudinary} from "@/lib/cloudinary";
import {env} from "@/lib/env";
import {requireApiAdmin} from "@/lib/api-auth";

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const payload = (await request.json().catch(() => ({}))) as {folder?: string};
  const folder = payload.folder ?? "lavender-bean/products";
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
