import axios from "axios";
import { apiCache } from "./cache";
import { CATEGORY_IDS, categoryIdToSlug, siteConfig } from "./config";
import { formatDate } from "@/utils";
import { formatDateEn, type Locale } from "@/lib/i18n";
import type {
  WordPressPost,
  WordPressFeaturedMedia,
  PortfolioItem,
  StandardizedPortfolio,
  PortfolioResponse,
  CategoriesResponse,
  PortfolioCategory,
  MediaItem,
  ImageMedia,
  VideoMedia,
} from "@/types";

// WordPress API Configuration
const WP_BASE = siteConfig.api.wordpress.baseUrl;

// Create axios instance with default config
const wpApi = axios.create({
  baseURL: WP_BASE,
  // Avoid the Node HTTP adapter's legacy URL parsing in proxy-from-env.
  adapter: "fetch",
  timeout: 30000, // Increased timeout to 30 seconds
  headers: {
    "Content-Type": "application/json",
  },
  // Enable credentials for CORS
  withCredentials: false,
});

// Add request interceptor to use ?rest_route= format
wpApi.interceptors.request.use(
  (config) => {
    const originalUrl = config.url || '';
    config.url = '/';
    config.params = {
      rest_route: `/wp/v2${originalUrl}`,
      ...config.params,
    };
    if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEBUG_API === "true") {
      console.log("API Request:", config.url, config.params);
    }
    return config;
  },
  (error) => {
    console.error("API Request Error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
wpApi.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEBUG_API === "true") {
      console.log("API Response:", response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    console.error("API Response Error:", error.message, error.response?.status);
    return Promise.reject(error);
  }
);

// WordPress API Client Class
export class WordPressAPI {
  static async getAllPortfolios(signal?: AbortSignal, lang?: "en"): Promise<PortfolioResponse> {
    const first = await this.getPortfolios({ per_page: 100, page: 1, lang }, signal);
    const items = [...first.items];
    for (let page = 2; page <= first.totalPages; page++) {
      signal?.throwIfAborted();
      const next = await this.getPortfolios({ per_page: 100, page, lang }, signal);
      items.push(...next.items);
    }
    return { ...first, items: Array.from(new Map(items.map(item => [item.id, item])).values()) };
  }

  /**
   * Fetch portfolio items from WordPress
   */
  static async getPortfolios(params?: {
    page?: number;
    per_page?: number;
    categories?: string;
    search?: string;
    orderby?: string;
    order?: "asc" | "desc";
    lang?: "en";
  }, signal?: AbortSignal): Promise<PortfolioResponse> {
    // Create cache key
    const cacheKey = `portfolios_${JSON.stringify(params || {})}`;

    // Try to get from cache first
    const cached = apiCache.get<PortfolioResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Map category names to IDs for the API
      let categoryId: number | undefined;
      if (params?.categories && params.categories !== "all") {
        categoryId = CATEGORY_IDS[params.categories as keyof typeof CATEGORY_IDS];
      }

      const request = (retry?: 1) => wpApi.get("/portfolios", {
        signal,
        params: {
          per_page: 12,
          orderby: "date",
          order: "desc",
          _embed: true, // Include featured media and other embedded data
          portfolio_category: categoryId, // Use category ID for filtering
          page: params?.page,
          search: params?.search,
          ...params,
          // Next.js replays an identical request's answer within a render, so the retry needs its own URL.
          _retry: retry,
        },
      });
      // One retry, so a brief WordPress hiccup does not fail a build or a refresh.
      const response = await request().catch((error) => {
        if (signal?.aborted) throw error;
        return request(1);
      });

      const items: PortfolioItem[] = response.data.map((post: WordPressPost) =>
        this.transformPortfolioPost(post)
      );

      // Get pagination info from headers
      const total = parseInt(response.headers["x-wp-total"] || "0");
      const totalPages = parseInt(response.headers["x-wp-totalpages"] || "1");
      const currentPage = params?.page || 1;

      const result: PortfolioResponse = {
        items,
        total,
        totalPages,
        currentPage,
      };

      // Cache the result for 5 minutes
      apiCache.set(cacheKey, result, 5);

      return result;
    } catch (error) {
      if (axios.isCancel(error) || signal?.aborted) throw error;
      console.error("Error fetching portfolios:", error);

      // Log more detailed error information in development
      if (process.env.NODE_ENV === 'development' && axios.isAxiosError(error)) {
        console.error("API Error Details:", {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
          baseURL: error.config?.baseURL,
        });

        if (error.code === "ERR_NETWORK") {
          console.error(
            "Network Error - Check if WordPress API is accessible at:",
            WP_BASE
          );
        }
      }

      // Never answer "no items" for a failed request: server pages would cache the empty list.
      throw error;
    }
  }

  /**
   * Fetch a single portfolio item by slug
   */
  static async getPortfolioBySlug(slug: string): Promise<PortfolioItem | null> {
    const cacheKey = `portfolio_${slug}`;

    // Try to get from cache first
    const cached = apiCache.get<PortfolioItem>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await wpApi.get("/portfolios", {
        params: {
          slug,
          _embed: true,
        },
      });

      if (response.data.length === 0) {
        return null;
      }

      const result = this.transformPortfolioPost(response.data[0]);

      // Cache the result for 10 minutes
      apiCache.set(cacheKey, result, 10);

      return result;
    } catch (error) {
      console.error("Error fetching portfolio by slug:", error);
      return null;
    }
  }

  /**
   * Fetch portfolio categories
   */
  static async getPortfolioCategories(): Promise<CategoriesResponse> {
    const cacheKey = "portfolio_categories";

    // Try to get from cache first
    const cached = apiCache.get<CategoriesResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await wpApi.get("/portfolio_category", {
        params: {
          per_page: 100,
          orderby: "name",
          order: "asc",
        },
      });

      const result: CategoriesResponse = {
        categories: response.data,
      };

      // Cache categories for 30 minutes (they don't change often)
      apiCache.set(cacheKey, result, 30);

      return result;
    } catch (error) {
      console.error("Error fetching categories:", error);
      return {
        categories: [],
      };
    }
  }

  /**
   * Fetch featured media by ID
   */
  static async getFeaturedMedia(
    mediaId: number
  ): Promise<WordPressFeaturedMedia | null> {
    try {
      const response = await wpApi.get(`/media/${mediaId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching featured media:", error);
      return null;
    }
  }

  /**
   * Transform WordPress post to PortfolioItem
   */
  static transformPortfolioPost(post: WordPressPost): PortfolioItem {
    // Extract category from post categories
    // This is a simplified approach - you might need to map category IDs to slugs
    const category = this.extractPortfolioCategory(post);

    // Extract featured image from embedded data
    const featuredImage = this.extractFeaturedImage(post);

    // Extract media items from ACF fields and content
    const media = this.extractMediaItems(post);

    // Fallback: If featured image is missing, find the first image media item
    const fallbackImage = !featuredImage
      ? (media.find((m): m is ImageMedia => m.type === "image") as ImageMedia | undefined)
      : undefined;

    return {
      ...post,
      category,
      featured_image: featuredImage || fallbackImage,
      media,
    } as PortfolioItem;
  }

  /**
   * Normalize any PortfolioItem into a unified, predictable StandardizedPortfolio model
   */
  static normalizePortfolio(item: PortfolioItem, locale: Locale = "th"): StandardizedPortfolio {
    const showDate = locale === "en" ? formatDateEn : formatDate;
    const acf = (item.acf || {}) as Record<string, unknown>;

    const getString = (key: string): string | undefined => {
      const val = acf[key];
      return typeof val === "string" && val.trim() ? val.trim() : undefined;
    };

    // Core Meta
    const clientName =
      getString("client_name") || getString("client") || getString("client_ngo");
    const rawProjectDate =
      getString("project_date") || getString("date") || item.date;
    const projectDate = showDate(rawProjectDate || "");
    const description =
      getString("project_description") ||
      getString("photo_description") ||
      getString("video_description") ||
      getString("editing_description") ||
      getString("design_description") ||
      getString("print_description") ||
      getString("exhibition_description") ||
      getString("campaign_description") ||
      getString("producer_description") ||
      getString("technical_details");
    const externalUrl =
      getString("external_url") ||
      getString("website_url") ||
      getString("video_link") ||
      getString("video_url") ||
      getString("github_url");

    // Gallery images
    const galleryImages: ImageMedia[] = (item.media || []).filter(
      (m): m is ImageMedia => m.type === "image"
    );

    // Extract embedded videos
    const videos: VideoMedia[] = this.extractVideoEmbeds(
      item.content?.rendered || ""
    );

    // Category-specific specs as dynamic label/value array
    const specs: Array<{ label: string; value: string }> = [];

    const addSpec = (label: string, value?: string) => {
      if (value) specs.push({ label, value });
    };

    addSpec("Client", clientName);
    addSpec("Date", projectDate);
    addSpec(
      "Location",
      getString("photo_location") || getString("location") || getString("venue_name")
    );
    addSpec(
      "Camera / Equipment",
      getString("camera_equipment") || getString("camera") || getString("video_equipment")
    );
    addSpec(
      "Style",
      getString("photography_style") || getString("design_type") || getString("video_type")
    );
    addSpec(
      "Technologies",
      getString("technologies_used") || getString("software") || getString("software_used")
    );
    addSpec(
      "Print Specs",
      getString("print_specifications") || getString("paper_type") || getString("print_dimensions")
    );
    addSpec(
      "Role",
      getString("project_role") || getString("production_role") || getString("role")
    );

    return {
      id: item.id,
      slug: item.slug,
      title:
        typeof item.title === "string"
          ? item.title
          : item.title?.rendered || "",
      category: item.category,
      date: projectDate || showDate(item.date || ""),
      meta: {
        clientName,
        projectDate,
        description,
        externalUrl,
      },
      featuredImage: item.featured_image,
      galleryImages,
      videos,
      specs,
      rawItem: item,
    };
  }

  /**
   * Extract portfolio category from post
   */
  private static extractPortfolioCategory(
    post: WordPressPost
  ): PortfolioCategory {
    if (post.portfolio_category && post.portfolio_category.length > 0) {
      return categoryIdToSlug(post.portfolio_category[0]);
    }
    return "photography";
  }

  /**
   * Extract featured image from embedded data
   */
  private static extractFeaturedImage(
    post: WordPressPost
  ): ImageMedia | undefined {
    // Check if featured media is embedded
    const embedded = (
      post as WordPressPost & {
        _embedded?: { "wp:featuredmedia"?: WordPressFeaturedMedia[] };
      }
    )._embedded;
    if (
      embedded &&
      embedded["wp:featuredmedia"] &&
      embedded["wp:featuredmedia"][0]
    ) {
      const media = embedded["wp:featuredmedia"][0];
      return {
        id: media.id.toString(),
        type: "image",
        url: media.source_url,
        alt: media.alt_text || "",
        caption: media.caption?.rendered || "",
        width: media.media_details?.width,
        height: media.media_details?.height,
        sizes: media.media_details?.sizes
          ? {
              thumbnail:
                media.media_details.sizes.thumbnail?.source_url ||
                media.source_url,
              medium:
                media.media_details.sizes.medium?.source_url ||
                media.source_url,
              large:
                media.media_details.sizes.large?.source_url || media.source_url,
              full: media.source_url,
            }
          : undefined,
      };
    }
    return undefined;
  }

  /**
   * Extract media items from ACF fields and content
   */
  private static extractMediaItems(post: WordPressPost): MediaItem[] {
    const media: MediaItem[] = [];

    // Extract images from content HTML (WordPress gallery blocks)
    const contentImages = this.extractImagesFromContent(post.content.rendered);
    media.push(...contentImages);

    // Extract from ACF fields if available
    if (post.acf.gallery && Array.isArray(post.acf.gallery)) {
      post.acf.gallery.forEach((item: unknown, index: number) => {
        const galleryItem = item as {
          id?: number;
          url?: string;
          source_url?: string;
          alt?: string;
          caption?: string;
          width?: number;
          height?: number;
        };

        media.push({
          id: galleryItem.id?.toString() || `gallery-${index}`,
          type: "image",
          url: galleryItem.url || galleryItem.source_url || "",
          alt: galleryItem.alt || "",
          caption: galleryItem.caption || "",
          width: galleryItem.width,
          height: galleryItem.height,
        });
      });
    }

    return media;
  }

  /**
   * Extract images from WordPress content HTML
   */
  private static extractImagesFromContent(content: string): ImageMedia[] {
    const images: ImageMedia[] = [];

    // Pattern to match WordPress gallery figures with images and captions
    const figureRegex =
      /<figure[^>]*class="[^"]*wp-block-image[^"]*"[^>]*>([\s\S]*?)<\/figure>/gi;
    let figureMatch;

    while ((figureMatch = figureRegex.exec(content)) !== null) {
      const figureContent = figureMatch[1];

      // Extract img tag
      const imgMatch = figureContent.match(
        /<img[^>]*src="([^"]*)"[^>]*(?:data-id="([^"]*)")?[^>]*(?:alt="([^"]*)")?[^>]*>/i
      );

      if (!imgMatch) continue;

      const [, src, dataId, alt] = imgMatch;

      // Extract figcaption
      const captionMatch = figureContent.match(
        /<figcaption[^>]*class="[^"]*wp-element-caption[^"]*"[^>]*>(.*?)<\/figcaption>/i
      );
      const caption = captionMatch ? captionMatch[1].trim() : "";

      // Replace old domain with current backend domain
      const correctedUrl = src.replace(
        "https://visarutsankham.com/",
        "https://api.sankham.cv/"
      );

      // Skip if already processed (avoid duplicates)
      if (images.some((img) => img.url === correctedUrl)) continue;

      images.push({
        id: dataId || `content-img-${images.length}`,
        type: "image",
        url: correctedUrl,
        alt: alt || "",
        caption: caption,
        // Extract dimensions from srcset if available
        ...this.extractImageDimensions(imgMatch[0]),
      });
    }

    // Also extract standalone images (not in figures) for backward compatibility
    const imgRegex =
      /<img[^>]*src="([^"]*)"[^>]*(?:data-id="([^"]*)")?[^>]*(?:alt="([^"]*)")?[^>]*>/gi;
    let match;

    while ((match = imgRegex.exec(content)) !== null) {
      const [, src, dataId, alt] = match;

      // Replace old domain with current backend domain
      const correctedUrl = src.replace(
        "https://visarutsankham.com/",
        "https://api.sankham.cv/"
      );

      // Skip if already processed (avoid duplicates)
      if (images.some((img) => img.url === correctedUrl)) continue;

      images.push({
        id: dataId || `content-img-${images.length}`,
        type: "image",
        url: correctedUrl,
        alt: alt || "",
        caption: "",
        // Extract dimensions from srcset if available
        ...this.extractImageDimensions(match[0]),
      });
    }

    return images;
  }

  /**
   * Extract image dimensions from img tag
   */
  private static extractImageDimensions(imgTag: string): {
    width?: number;
    height?: number;
  } {
    const widthMatch = imgTag.match(/width="(\d+)"/);
    const heightMatch = imgTag.match(/height="(\d+)"/);

    return {
      width: widthMatch ? parseInt(widthMatch[1]) : undefined,
      height: heightMatch ? parseInt(heightMatch[1]) : undefined,
    };
  }

  /**
   * Safely render WordPress HTML content
   * This handles Elementor and other WordPress content
   */
  static renderContent(htmlContent: string): string {
    // Basic sanitization - you might want to use a library like DOMPurify for production
    // For now, we'll return the content as-is since it's from a trusted source
    return htmlContent;
  }

  /**
   * Extract video embeds from WordPress content
   */
  static extractVideoEmbeds(content: string): VideoMedia[] {
    const videos: VideoMedia[] = [];

    // YouTube embed pattern
    const youtubeRegex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/gi;
    let match;

    while ((match = youtubeRegex.exec(content)) !== null) {
      videos.push({
        id: match[1],
        type: "video",
        provider: "youtube",
        videoId: match[1],
        url: `https://www.youtube.com/watch?v=${match[1]}`,
        thumbnail: `https://img.youtube.com/vi/${match[1]}/maxresdefault.jpg`,
      });
    }

    // Vimeo embed pattern
    const vimeoRegex = /(?:vimeo\.com\/)([0-9]+)/gi;
    while ((match = vimeoRegex.exec(content)) !== null) {
      videos.push({
        id: match[1],
        type: "video",
        provider: "vimeo",
        videoId: match[1],
        url: `https://vimeo.com/${match[1]}`,
      });
    }

    return videos;
  }
}

// Export default instance
export default WordPressAPI;
