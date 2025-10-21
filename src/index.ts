import { createEmailIndex } from "./elastic";

import { accounts } from "./types";

import { startEmailSyncForAccount } from "./imapsync";

import express from "express";

import bodyParser from "body-parser";

import searchRouter from "./searchApi";

const app = express();

app.use(bodyParser.json());

app.use("/api/emails", searchRouter);

async function main() {
  await createEmailIndex();
  app.listen(3000, () => {
    console.log(`🚀 Server running on http://localhost:3000`);
  });
  for (const account of accounts) {
    startEmailSyncForAccount(account).catch((err) =>
      console.error(`[${account.user}] ❌ Error:`, err)
    );
  }
}

main();
