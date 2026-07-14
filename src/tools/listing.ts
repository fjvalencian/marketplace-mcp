import { z } from "zod";
import type { FacebookClient } from "../facebook/client.js";

export const getListingSchema = {
  listing_id: z.string().describe("Facebook Marketplace listing ID"),
};

export function createListingHandler(client: FacebookClient) {
  return async (args: { listing_id: string }) => {
    try {
      const listing = await client.getListingDetail(args.listing_id);

      const parts = [
        `# ${listing.title}`,
        "",
        `**Price:** ${listing.price}`,
        listing.condition ? `**Condition:** ${listing.condition}` : null,
        `**Location:** ${listing.location}`,
        listing.isPending ? "**Status:** ⏳ Pending" : null,
        "",
        listing.description
          ? `## Description\n${listing.description}`
          : null,
        "",
        `**Seller:** ${listing.seller.name}`,
        listing.seller.profileUrl
          ? `**Profile:** ${listing.seller.profileUrl}`
          : null,
        "",
        listing.images.length > 0
          ? `**Images:** ${listing.images.length} photo(s)\n${listing.images.map((u, i) => `  ${i + 1}. ${u}`).join("\n")}`
          : null,
        "",
        `🔗 ${listing.url}`,
      ]
        .filter(Boolean)
        .join("\n");

      return {
        content: [{ type: "text" as const, text: parts }],
      };
    } catch (error) {
      // Always surface the direct link so the user can open the listing even
      // when the API can't return its details.
      const url = `https://www.facebook.com/marketplace/item/${args.listing_id}/`;
      return {
        content: [
          {
            type: "text" as const,
            text:
              `No pude obtener el detalle completo de este aviso.\n` +
              `${error instanceof Error ? error.message : String(error)}\n\n` +
              `🔗 ${url}`,
          },
        ],
        isError: true,
      };
    }
  };
}
