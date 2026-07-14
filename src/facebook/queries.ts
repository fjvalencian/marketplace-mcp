// Known GraphQL doc_ids for Facebook Marketplace.
// These are hashed operation identifiers that Facebook rotates on deploys.
// Run `npm run capture-queries` to discover current values if these break.

export const MARKETPLACE_SEARCH_DOC_ID = "7111939778879383";
export const LOCATION_SEARCH_DOC_ID = "5585904654783609";

// Listing detail uses a different approach — we extract the doc_id dynamically
// or fall back to fetching the listing page and parsing embedded data.
export let LISTING_DETAIL_DOC_ID = "";

export function setListingDetailDocId(docId: string) {
  LISTING_DETAIL_DOC_ID = docId;
}

export function buildSearchVariables(params: {
  query: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  minPrice?: number;
  maxPrice?: number;
  category?: string;
  priceScale?: number;
  daysSinceListed?: number;
  condition?: string[];
  limit: number;
  cursor?: string;
}) {
  // Facebook expresses price bounds in a 2-decimal minor unit (i.e. *100),
  // EVEN for currencies that have no cents in real life such as CLP or JPY.
  // Verified empirically: sending 2_000_000 unscaled for a CLP search returned
  // items around 20.000 CLP (Facebook divided by 100). So the correct scale is
  // 100 for essentially every currency. It is exposed as an override just in
  // case a market ever behaves differently. Default: 100.
  const scale = params.priceScale && params.priceScale > 0 ? params.priceScale : 100;

  const browseParams: Record<string, unknown> = {
    commerce_enable_local_pickup: true,
    commerce_enable_shipping: true,
    commerce_search_and_rp_available: true,
    commerce_search_and_rp_condition:
      params.condition && params.condition.length > 0
        ? params.condition
        : null,
    commerce_search_and_rp_ctime_days:
      params.daysSinceListed && params.daysSinceListed > 0
        ? params.daysSinceListed
        : null,
    filter_location_latitude: params.latitude,
    filter_location_longitude: params.longitude,
    filter_price_lower_bound: params.minPrice
      ? Math.round(params.minPrice * scale)
      : 0,
    filter_price_upper_bound: params.maxPrice
      ? Math.round(params.maxPrice * scale)
      : 214748364700,
    filter_radius_km: params.radiusKm,
  };

  if (params.category) {
    browseParams.commerce_search_and_rp_category_id = params.category;
  }

  const variables: Record<string, unknown> = {
    count: params.limit,
    params: {
      bqf: {
        callsite: "COMMERCE_MKTPLACE_WWW",
        query: params.query,
      },
      browse_request_params: browseParams,
      custom_request_params: {
        surface: "SEARCH",
      },
    },
  };

  if (params.cursor) {
    variables.cursor = params.cursor;
  }

  return variables;
}

export function buildLocationSearchVariables(query: string) {
  return {
    params: {
      caller: "MARKETPLACE",
      page_category: ["CITY", "SUBCITY", "NEIGHBORHOOD"],
      query,
    },
  };
}
