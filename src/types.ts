import dotenv from "dotenv";

dotenv.config();

// Conceptual Interface
export interface EmailDocument {
  id: string; // Unique message ID
  accountId: string;
  folder: string; // INBOX, Sent, etc.
  subject: string;
  body: string; // Plain text content
  from: string;
  to: string[];
  date: Date;
  aiCategory:
    | "Interested"
    | "Meeting Booked"
    | "Not Interested"
    | "Spam"
    | "Out of Office"
    | "Uncategorized";
  // Elasticsearch metadata
  indexedAt: Date;
}

interface accountInfo {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
}

export const accounts: accountInfo[] = [
  {
    host: "imap.gmail.com",
    port: Number(process.env.ACCOUNT1_PORT!),
    secure: process.env.ACCOUNT1_SECURE!.toLowerCase() === "true",
    user: process.env.ACCOUNT1_USER!,
    pass: process.env.ACCOUNT1_PASS!,
  },
  {
    host: "imap.other.com",
    port: Number(process.env.ACCOUNT2_PORT!),
    secure: process.env.ACCOUNT2_SECURE!.toLowerCase() === "true",
    user: process.env.ACCOUNT2_USER!,
    pass: process.env.ACCOUNT2_PASS!,
  },
];
