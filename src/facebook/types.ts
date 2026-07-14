export interface FacebookCookie {
  host: string;
  name: string;
  value: string;
  path: string;
  expires: number;
  secure: boolean;
  httpOnly: boolean;
}

export interface FacebookSession {
  cookies: FacebookCookie[];
  cookieHeader: string;
  fbDtsg: string;
  lsd: string;
  jazoest: string;
  clientRevision: string;
  userId: string;
}

export interface MarketplaceListing {
  id: string;
  title: string;
  price: string;
  /** Numeric price in the listing's LOCAL currency (e.g. CLP), parsed from the
   * formatted price string. null if unknown. NOT Facebook's `amount` field,
   * which is USD cents. */
  priceAmount: number | null;
  currency: string;
  isSold: boolean;
  location: string;
  imageUrl: string;
  sellerName: string;
  postedDate: string;
  url: string;
  isPending: boolean;
}

export interface MarketplaceListingDetail extends MarketplaceListing {
  description: string;
  images: string[];
  condition: string;
  seller: {
    name: string;
    profileUrl: string;
  };
}

export type SortBy = "best_match" | "price_asc" | "price_desc" | "date_desc";

export type ItemCondition = "new" | "used_like_new" | "used_good" | "used_fair";

export interface SearchParams {
  query: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  minPrice?: number;
  maxPrice?: number;
  category?: string;
  /** Multiplier applied to price filters. Facebook uses a 2-decimal minor unit
   * for all currencies (incl. CLP/JPY), so this defaults to 100. */
  priceScale?: number;
  /** Restrict to items listed within the last N days. */
  daysSinceListed?: number;
  /** Item condition filter (server-side). */
  condition?: ItemCondition[];
  /** Client-side ordering applied to the returned page. */
  sortBy?: SortBy;
  limit: number;
  cursor?: string;
}

export interface SearchResult {
  listings: MarketplaceListing[];
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface SavedMonitor {
  id: string;
  name: string;
  params: Omit<SearchParams, "cursor">;
  seenIds: string[];
  createdAt: string;
  lastChecked: string | null;
}
