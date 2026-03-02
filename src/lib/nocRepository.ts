import { promises as fs } from "fs";
import path from "path";
import seedRecords from "@/data/noc-seed.json";
import { z } from "zod";
import { NocRecord } from "./types";

const CACHE_DIR = path.join(process.cwd(), ".cache");
const CACHE_FILE = path.join(CACHE_DIR, "noc-records.json");
const META_FILE = path.join(CACHE_DIR, "noc-meta.json");
const DAY_MS = 24 * 60 * 60 * 1000;

const NOC_SOURCE_URLS = [
  "https://www150.statcan.gc.ca/n1/pub/12-583-x/12-583-x2022001-eng.csv"
];

const csvRowSchema = z.record(z.string(), z.string());

let memoizedRecords: NocRecord[] | null = null;

const parseCsv = (raw: string): Record<string, string>[] => {
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    const cols = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = (cols[i] || "").trim().replace(/^"|"$/g, "");
    });
    return csvRowSchema.parse(row);
  });
};

const normalizeRows = (rows: Record<string, string>[], sourceUrl: string): NocRecord[] => {
  const mapped = rows
    .map((row) => {
      const code = row.NOC || row["NOC 2021 Code"] || row["Unit Group"] || "";
      if (!/^\d{5}$/.test(code)) return null;
      const duties = (row["Main duties"] || row["Main Duties"] || "")
        .split(/\n|;/)
        .map((v) => v.trim())
        .filter(Boolean);
      return {
        noc: code,
        title: row.Title || row["Unit group title"] || "Unknown title",
        leadStatement: row["Lead statement"] || "",
        mainDuties: duties,
        employmentRequirements: (row["Employment requirements"] || "").split(/\n|;/).map((v) => v.trim()).filter(Boolean),
        examples: (row.Examples || row["Example Titles"] || "").split(/\n|;/).map((v) => v.trim()).filter(Boolean),
        teer: Number(row.TEER || row["Teer category"] || 0),
        hierarchy: {
          broad: row["Broad occupational category"] || "",
          major: row["Major group"] || "",
          subMajor: row["Sub-major group"] || "",
          minor: row["Minor group"] || "",
        },
        source: {
          datasetName: "NOC 2021 Version 1.0",
          version: "1.0",
          fetchedAt: new Date().toISOString(),
          url: sourceUrl,
        },
      } satisfies NocRecord;
    })
    .filter((x): x is NocRecord => Boolean(x));

  return mapped.length > 0 ? mapped : (seedRecords as NocRecord[]);
};

async function ensureCacheDir() {
  await fs.mkdir(CACHE_DIR, { recursive: true });
}

async function readCache(): Promise<NocRecord[] | null> {
  try {
    const text = await fs.readFile(CACHE_FILE, "utf8");
    return JSON.parse(text) as NocRecord[];
  } catch {
    return null;
  }
}

async function shouldRefresh(): Promise<boolean> {
  try {
    const text = await fs.readFile(META_FILE, "utf8");
    const meta = JSON.parse(text) as { fetchedAt: string };
    return Date.now() - new Date(meta.fetchedAt).getTime() > DAY_MS;
  } catch {
    return true;
  }
}

export async function downloadAndCacheNocData(force = false): Promise<NocRecord[]> {
  await ensureCacheDir();
  if (!force && !(await shouldRefresh())) {
    const cached = await readCache();
    if (cached?.length) return cached;
  }

  for (const url of NOC_SOURCE_URLS) {
    try {
      const response = await fetch(url, { headers: { "User-Agent": "CV-Revision-MVP/1.0" } });
      if (!response.ok) continue;
      const raw = await response.text();
      const records = normalizeRows(parseCsv(raw), url);
      if (records.length) {
        await fs.writeFile(CACHE_FILE, JSON.stringify(records, null, 2), "utf8");
        await fs.writeFile(META_FILE, JSON.stringify({ fetchedAt: new Date().toISOString(), url }, null, 2), "utf8");
        return records;
      }
    } catch {
      // continue to next URL or seed fallback
    }
  }

  const fallback = seedRecords as NocRecord[];
  await fs.writeFile(CACHE_FILE, JSON.stringify(fallback, null, 2), "utf8");
  await fs.writeFile(META_FILE, JSON.stringify({ fetchedAt: new Date().toISOString(), url: "seed" }, null, 2), "utf8");
  return fallback;
}

export async function getAllNocs(): Promise<NocRecord[]> {
  if (memoizedRecords) return memoizedRecords;
  const cached = await readCache();
  memoizedRecords = cached?.length ? cached : await downloadAndCacheNocData(false);
  return memoizedRecords;
}

export async function getNocByCode(code: string): Promise<NocRecord | null> {
  const data = await getAllNocs();
  return data.find((r) => r.noc === code) ?? null;
}

export async function searchNocs(query: string): Promise<NocRecord[]> {
  const q = query.toLowerCase().trim();
  const data = await getAllNocs();
  if (!q) return data.slice(0, 10);
  return data
    .map((r) => {
      const hay = `${r.noc} ${r.title} ${r.leadStatement} ${r.mainDuties.join(" ")}`.toLowerCase();
      const score = q.split(/\s+/).reduce((acc, token) => acc + (hay.includes(token) ? 1 : 0), 0);
      return { r, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((x) => x.r);
}
