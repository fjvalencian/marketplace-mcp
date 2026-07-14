import { z } from "zod";
import type { FacebookClient } from "../facebook/client.js";
import type {
  MarketplaceListing,
  SortBy,
  ItemCondition,
} from "../facebook/types.js";

export const searchListingsSchema = {
  query: z.string().describe("Search query (e.g. 'bmw e30', 'macbook pro')"),
  latitude: z.number().describe("Latitude of search center"),
  longitude: z.number().describe("Longitude of search center"),
  radius_km: z
    .number()
    .default(50)
    .describe("Search radius in kilometers (default: 50)"),
  min_price: z
    .number()
    .optional()
    .describe(
      "Minimum price filter, in the listing's currency units (e.g. CLP pesos, USD dollars)"
    ),
  max_price: z
    .number()
    .optional()
    .describe(
      "Maximum price filter, in the listing's currency units (e.g. CLP pesos, USD dollars)"
    ),
  price_scale: z
    .number()
    .optional()
    .describe(
      "Advanced: multiplier applied to min_price/max_price before sending to Facebook. Facebook uses a 2-decimal minor unit for ALL currencies (including CLP/JPY), so the default 100 is almost always correct. Only override if price filtering behaves oddly in a specific market. Default: 100"
    ),
  condition: z
    .array(z.enum(["new", "used_like_new", "used_good", "used_fair"]))
    .optional()
    .describe("Filter by item condition (server-side)"),
  days_since_listed: z
    .number()
    .optional()
    .describe("Only show items listed within the last N days"),
  sort_by: z
    .enum(["best_match", "price_asc", "price_desc", "date_desc"])
    .optional()
    .describe(
      "Order the returned results: best_match (default), price_asc, price_desc, date_desc (newest first)"
    ),
  category: z.string().optional().describe("Category ID to filter by"),
  cursor: z
    .string()
    .optional()
    .describe(
      "Pagination cursor from a previous search's 'next cursor' to fetch the following page"
    ),
  limit: z
    .number()
    .default(20)
    .describe("Max number of results (default: 20)"),
};

/**
 * Heuristic to flag obviously fake / placeholder prices that sellers use to
 * force a message (e.g. $0, $123, $12.345.678, $1.111.111).
 */
function isSuspiciousPrice(amount: number | null): boolean {
  if (amount == null) return false;
  if (amount === 0) return true;
  const digits = String(Math.round(Math.abs(amount)));
  if (digits.length >= 3) {
    // Ascending run: 123, 1234, 12345678
    const ascending = digits
      .split("")
      .every((d, i, arr) => i === 0 || Number(d) === Number(arr[i - 1]) + 1);
    if (ascending) return true;
    // All identical digits: 111, 9999
    if (/^(\d)\1+$/.test(digits)) return true;
  }
  return false;
}

function sortListings(
  listings: MarketplaceListing[],
  sortBy: SortBy
): MarketplaceListing[] {
  const copy = [...listings];
  const priceKey = (l: MarketplaceListing) =>
    l.priceAmount == null || l.priceAmount === 0
      ? Number.POSITIVE_INFINITY
      : l.priceAmount;
  switch (sortBy) {
    case "price_asc":
      return copy.sort((a, b) => priceKey(a) - priceKey(b));
    case "price_desc":
      return copy.sort((a, b) => {
        const av = a.priceAmount ?? -Infinity;
        const bv = b.priceAmount ?? -Infinity;
        return bv - av;
      });
    case "date_desc":
      return copy.sort(
        (a, b) =>
          new Date(b.postedDate || 0).getTime() -
          new Date(a.postedDate || 0).getTime()
      );
    default:
      return copy;
  }
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  const ymd = d.toISOString().slice(0, 10);
  if (days <= 0) return `${ymd} (hoy)`;
  if (days === 1) return `${ymd} (ayer)`;
  return `${ymd} (hace ${days} días)`;
}

export function createSearchHandler(client: FacebookClient) {
  return async (args: {
    query: string;
    latitude: number;
    longitude: number;
    radius_km: number;
    min_price?: number;
    max_price?: number;
    price_scale?: number;
    condition?: ItemCondition[];
    days_since_listed?: number;
    sort_by?: SortBy;
    category?: string;
    cursor?: string;
    limit: number;
  }) => {
    try {
      const result = await client.searchListings({
        query: args.query,
        latitude: args.latitude,
        longitude: args.longitude,
        radiusKm: args.radius_km,
        minPrice: args.min_price,
        maxPrice: args.max_price,
        priceScale: args.price_scale,
        condition: args.condition,
        daysSinceListed: args.days_since_listed,
        category: args.category,
        cursor: args.cursor,
        limit: args.limit,
      });

      if (result.listings.length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: `No listings found for "${args.query}" within ${args.radius_km}km.`,
            },
          ],
        };
      }

      const listings = args.sort_by
        ? sortListings(result.listings, args.sort_by)
        : result.listings;

      const summary = listings
        .map((l, i) => {
          const flag = isSuspiciousPrice(l.priceAmount)
            ? " ⚠️ precio dudoso"
            : "";
          const status = l.isSold
            ? " 🚫 VENDIDO"
            : l.isPending
              ? " ⏳ PENDING"
              : "";
          const date = formatDate(l.postedDate);
          const lines = [
            `${i + 1}. **${l.title}** — ${l.price}${flag}${status}`,
            `   📍 ${l.location} | 👤 ${l.sellerName}${date ? ` | 🗓️ ${date}` : ""}`,
            `   🔗 ${l.url}`,
          ];
          if (l.imageUrl) lines.push(`   🖼️ ${l.imageUrl}`);
          lines.push(`   id: ${l.id}`);
          return lines.join("\n");
        })
        .join("\n\n");

      const footer = result.hasNextPage && result.endCursor
        ? `\n\n_More results available. To fetch the next page, search again with cursor: "${result.endCursor}"._`
        : "";

      const text = `Found ${listings.length} listings for "${args.query}"${args.sort_by ? ` (sorted by ${args.sort_by})` : ""}:\n\n${summary}${footer}`;

      return {
        content: [{ type: "text" as const, text }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error searching listings: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  };
}
