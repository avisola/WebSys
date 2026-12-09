import { createServer } from "./apiServer.js";
createServer().start().catch((e) => { console.error(e); process.exit(1); });
