import { checkBotId } from "botid/server";
import { createJoin } from "../lib/join.js";

export const POST = createJoin({
  checkBotId: checkBotId,
  fetch: globalThis.fetch,
  env: process.env,
  log: console
});
