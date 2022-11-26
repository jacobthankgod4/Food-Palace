import { createServer } from "node:http";
import { handleApiRequest } from "../server/router.js";

const port = Number(process.env.API_PORT || 8787);

const server = createServer(async (req, res) => {
  try {
    await handleApiRequest(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ message: error.message }));
    }
  }
});

server.listen(port, () => {
  console.log(`API dev server listening on http://localhost:${port}`);
});
