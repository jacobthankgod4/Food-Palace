import { handleApiRequest } from "../server/router.js";

export default async function handler(req, res) {
  await handleApiRequest(req, res);
}
