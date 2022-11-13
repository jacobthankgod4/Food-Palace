import net from "node:net";
import tls from "node:tls";

const ref = "kmlnrvhwtreyogyhncxf";
const regions = [
  "us-east-1", "us-east-2", "us-west-1", "us-west-2",
  "eu-west-1", "eu-west-2", "eu-west-3", "eu-central-1", "eu-central-2",
  "eu-north-1", "ap-southeast-1", "ap-southeast-2", "ap-northeast-1",
  "ap-northeast-2", "ap-south-1", "sa-east-1", "ca-central-1",
];
const hosts = [];
for (const prefix of ["aws-0", "aws-1"]) {
  for (const region of regions) hosts.push(`${prefix}-${region}.pooler.supabase.com`);
}

function startupPacket() {
  const params = Buffer.from(
    `user\0postgres.${ref}\0database\0postgres\0client_encoding\0UTF8\0\0`,
    "utf8",
  );
  const header = Buffer.alloc(8);
  header.writeInt32BE(params.length + 8, 0);
  header.writeInt32BE(196608, 4);
  return Buffer.concat([header, params]);
}

function probe(host) {
  return new Promise((resolve) => {
    let settled = false;
    let socket;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      socket?.destroy();
      resolve({ host, ...result });
    };

    socket = net.connect({ host, port: 6543 });
    socket.setTimeout(7000, () => finish({ status: "timeout" }));

    socket.once("connect", () => {
      const sslRequest = Buffer.alloc(8);
      sslRequest.writeInt32BE(8, 0);
      sslRequest.writeInt32BE(80877103, 4);
      socket.write(sslRequest);
    });

    socket.once("data", (chunk) => {
      const answer = String.fromCharCode(chunk[0]);
      if (answer !== "S") {
        finish({ status: "no-ssl", detail: answer });
        return;
      }
      const secure = tls.connect({
        socket,
        servername: host,
        rejectUnauthorized: false,
      });
      socket = secure;
      secure.once("secureConnect", () => secure.write(startupPacket()));
      secure.setTimeout(7000, () => finish({ status: "timeout" }));
      secure.on("data", (reply) => {
        const type = String.fromCharCode(reply[0]);
        if (type === "R" || type === "S") finish({ status: "ok" });
        else if (type === "E") {
          const text = reply.toString("utf8");
          finish({
            status: text.includes("Tenant or user not found") ? "wrong-region" : "error",
            detail: text.replace(/[^\x20-\x7E]/g, " ").slice(0, 120),
          });
        }
      });
      secure.on("error", (error) => finish({ status: "error", detail: error.message }));
    });

    socket.on("error", (error) => finish({ status: "error", detail: error.message }));
  });
}

const results = await Promise.all(hosts.map(probe));
console.log(JSON.stringify(results.filter((row) => row.status !== "wrong-region"), null, 2));
