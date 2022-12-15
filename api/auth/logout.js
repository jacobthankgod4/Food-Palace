import authLogout from "../../server/handlers/auth-logout.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed." });
  }
  await authLogout(req, res);
}