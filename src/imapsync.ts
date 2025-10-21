import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { EmailDocument, accounts } from "./types";
import { indexEmail } from "./elastic";

// ------------------------------
// Parse a raw email message
// ------------------------------
async function parseEmail(
  source: Buffer,
  accountId: string,
  folder: string
): Promise<EmailDocument> {
  const parsed = await simpleParser(source);
  const toAddresses: string[] = parsed.to
    ? (Array.isArray(parsed.to) ? parsed.to : [parsed.to]).flatMap((a) =>
        a.value.map((v) => v.address || "")
      )
    : [];

  return {
    id: parsed.messageId || Date.now().toString(),
    accountId,
    folder,
    subject: parsed.subject || "(no subject)",
    body: parsed.text || "",
    from: parsed.from?.text || "",
    to: toAddresses,
    date: parsed.date || new Date(),
    aiCategory: "Uncategorized",
    indexedAt: new Date(),
  };
}

// ------------------------------
// Keep IMAP IDLE alive
// ------------------------------
async function keepAlive(client: ImapFlow, accountId: string) {
  while (true) {
    try {
      console.log(`[${accountId}] 🕓 Entering IDLE mode...`);
      await client.idle();
      console.log(`[${accountId}] 🔁 Restarting IDLE mode...`);
    } catch (err) {
      console.error(`[${accountId}] ⚠️ IDLE error, reconnecting...`, err);
      await client.connect();
    }
    await new Promise((res) => setTimeout(res, 1000));
  }
}

// ------------------------------
// Sync emails for a single folder
// ------------------------------
async function syncFolder(client: ImapFlow, accountId: string, folder: string) {
  const lock = await client.getMailboxLock(folder);
  console.log(`[${accountId}] 📥 Folder opened: ${folder}`);

  try {
    const since = new Date();
    since.setDate(since.getDate() - 1); // last 1 day emails

    const messages = client.fetch({ since }, { envelope: true, source: true });
    for await (const message of messages) {
      if (!message.source) continue;
      const email = await parseEmail(message.source, accountId, folder);
      console.log(`[${accountId}] 📨 Synced [${folder}]:`, email.subject);
      await indexEmail(email);
    }
  } finally {
    lock.release();
  }
}

// ------------------------------
// Start IMAP email sync for one account
// ------------------------------
export async function startEmailSyncForAccount(account: (typeof accounts)[0]) {
  const client = new ImapFlow({
    host: account.host,
    port: account.port,
    secure: account.secure,
    auth: { user: account.user, pass: account.pass },
  });

  await client.connect();
  console.log(`✅ Connected: ${account.user}`);

  // ------------------------------
  // 1️⃣ Get all mailboxes dynamically
  // ------------------------------
  const allMailboxes = await client.list();
  console.log(`[${account.user}] 🗂 Available folders:`);
  allMailboxes.forEach((m) => console.log(`- ${m.path}`));

  // ------------------------------
  // 2️⃣ Pick only important folders
  // ------------------------------
  const foldersToSync = allMailboxes
    .filter((m) =>
      ["INBOX", "Sent", "Drafts"].some((kw) =>
        m.path.toLowerCase().includes(kw.toLowerCase())
      )
    )
    .map((m) => m.path);

  console.log(`[${account.user}] 📂 Syncing folders:`, foldersToSync);

  // ------------------------------
  // 3️⃣ Sync each folder once
  // ------------------------------
  for (const folder of foldersToSync) {
    await syncFolder(client, account.user, folder);
  }

  // ------------------------------
  // 4️⃣ Real-time listener (IDLE)
  // ------------------------------
  client.on("exists", async () => {
    console.log(`[${account.user}] 📬 New mail detected!`);
    for (const folder of foldersToSync) {
      const lock = await client.getMailboxLock(folder);
      try {
        const latest = await client.fetchOne("*", {
          envelope: true,
          source: true,
        });
        if (latest !== false && latest.source) {
          const email = await parseEmail(latest.source, account.user, folder);
          console.log(
            `[${account.user}] 🆕 New email [${folder}]:`,
            email.subject
          );
          await indexEmail(email);
        }
      } finally {
        lock.release();
      }
    }
  });

  // ------------------------------
  // 5️⃣ Keep connection alive
  // ------------------------------
  keepAlive(client, account.user);
}
