import { Client } from "@elastic/elasticsearch";

import { EmailDocument } from "./types";

export const esClient = new Client({
  node: "http://localhost:9200",
});

export async function createEmailIndex() {
  const indexExists = await esClient.indices.exists({ index: "emails" });

  if (!indexExists) {
    await esClient.indices.create({
      index: "emails",
      mappings: {
        properties: {
          subject: { type: "text" },
          body: { type: "text" },
          accountId: { type: "keyword" },
          folder: { type: "keyword" },
          date: { type: "date" },
          aiCategory: { type: "keyword" },
          indexedAt: { type: "date" },
          from: { type: "keyword" },
          to: { type: "keyword" }, // trailing comma is fine
        },
      },
    });

    console.log('✅ Elasticsearch index "emails" created');
  } else {
    console.log('ℹ️ Elasticsearch index "emails" already exists');
  }
}

export async function indexEmail(email: EmailDocument) {
  try {
    await esClient.index({
      index: "emails",
      id: email.id, // use unique message ID
      document: email,
    });
    console.log(`📥 Indexed email: ${email.subject}`);
  } catch (err) {
    console.error("❌ Failed to index email:", err);
  }
}
