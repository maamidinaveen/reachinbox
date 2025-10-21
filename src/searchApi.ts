import express from "express";
import { esClient } from "./elastic";
import { EmailDocument } from "./types";

const router = express.Router();

router.post("/search", async (req, res) => {
  try {
    const { query = "", accountId, folder, page = 1, limit = 20 } = req.body;

    const esQuery: any = { bool: { must: [], filter: [] } };

    if (query) {
      esQuery.bool.must.push({
        multi_match: {
          query,
          fields: ["subject", "body"],
          fuzziness: "AUTO",
        },
      });
    }

    if (accountId) esQuery.bool.filter.push({ term: { accountId } });
    if (folder) esQuery.bool.filter.push({ term: { folder } });

    const response = await esClient.search({
      index: "emails",
      from: (page - 1) * limit,
      size: limit,
      query: esQuery,
    });

    const hits = response.hits.hits.map(
      (hit: any) => hit._source as EmailDocument
    );
    const total =
      typeof response.hits.total === "number"
        ? response.hits.total
        : response.hits.total?.value || 0;

    res.json({ total, page, limit, emails: hits });
  } catch (error) {
    console.error("❌ Search error:", error);
    res.status(500).json({ error: "Search failed" });
  }
});

export default router;
