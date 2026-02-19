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

  const signature = cloudinary.utils.api_sign_request(
    {
      folder,
      timestamp,
    },
    env.CLOUDINARY_API_SECRET,
  );

  return NextResponse.json({
    signature,
    timestamp,
    folder,
    apiKey: env.CLOUDINARY_API_KEY,
    cloudName: env.CLOUDINARY_CLOUD_NAME,
  });
}
