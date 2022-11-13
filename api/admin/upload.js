import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, readRawBody, sendJson } from "../_lib/http.js";

const BUCKET = "food-images";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!requireAdmin(req, res)) return;

  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return sendJson(res, 503, {
        message:
          "Image uploads need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.",
      });
    }

    const filename = String(req.query?.filename || "").replace(/[^\w.\-]/g, "");
    const contentType = String(req.headers["content-type"] || "image/png");
    if (!filename) return sendJson(res, 400, { message: "A filename is required." });
    if (!contentType.startsWith("image/")) {
      return sendJson(res, 415, { message: "Only image uploads are allowed." });
    }

    const body = await readRawBody(req);
    if (body.length === 0) return sendJson(res, 400, { message: "Empty upload." });
    if (body.length > 4 * 1024 * 1024) {
      return sendJson(res, 413, { message: "Images must be 4MB or smaller." });
    }

    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const path = `${Date.now()}-${filename}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, body, { contentType, upsert: false });

    if (error) {
      return sendJson(res, 502, {
        message: `Supabase upload failed: ${error.message}`,
      });
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    sendJson(res, 201, { url: data.publicUrl });
  } catch (error) {
    handleError(res, error);
  }
}
