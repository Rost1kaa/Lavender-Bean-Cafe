import {v2 as cloudinary} from "cloudinary";
import {env} from "@/lib/env";

function sanitize(value: string) {
  return value.trim();
}

cloudinary.config({
  cloud_name: sanitize(env.CLOUDINARY_CLOUD_NAME),
  api_key: sanitize(env.CLOUDINARY_API_KEY),
  api_secret: sanitize(env.CLOUDINARY_API_SECRET),
});

export {cloudinary};
