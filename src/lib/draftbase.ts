import { createClient, type Entry } from "@draftbase/sdk";

const apiKey = import.meta.env.DRAFTBASE_API_KEY;

// Runs only in Node, at build time. Astro exposes non-PUBLIC_ env vars to server code only,
// so the key is never inlined into anything the browser downloads.
const client = apiKey
	? createClient({
			apiKey,
			baseUrl: import.meta.env.DRAFTBASE_API_URL ?? "https://api.draftbase.co",
			environment: import.meta.env.DRAFTBASE_ENVIRONMENT ?? "production",
			cacheTtlMs: 60_000,
		})
	: null;

export const SITE_NAME = "Scraper Rust";
export const SITE_DESCRIPTION =
	"High-performance Rust web scraping platform with automated scheduling, scenario management, and real-time analytics.";

/** The API returns entry-level `tags`; the SDK's `Entry` type doesn't declare them yet. */
export type DbEntry<Fields> = Entry<Fields> & { tags: string[] };

/**
 * All published entries of one template, following cursor pagination to the end.
 * `templateId` is the template's key (e.g. "blogPost"), not a database id.
 * `include` resolves `reference` and `media` fields into nested objects — depth 1 turns
 * a post's `author` id into the author entry, depth 2 would also resolve that author's own
 * references.
 */
export async function getAll<Fields>(templateId: string, include = 1): Promise<DbEntry<Fields>[]> {
	if (!client) {
		return getStaticEntries(templateId) as unknown as DbEntry<Fields>[];
	}
	const all: DbEntry<Fields>[] = [];
	let after: string | undefined;
	do {
		// The SDK's option is named `contentTypeId`, but the API's query param is `templateId`.
		const page = await client.getEntries<Fields>({ templateId, after, limit: 100, include });
		all.push(...(page.entries as DbEntry<Fields>[]));
		after = page.nextCursor ?? undefined;
	} while (after);
	return all;
}

function getStaticEntries(templateId: string): DbEntry<Record<string, unknown>>[] {
	const now = new Date().toISOString();
	const author: DbEntry<Author> = {
		_id: "static-author-1",
		templateId: "author",
		createdAt: now,
		updatedAt: now,
		tags: [],
		fields: {
			name: "Admin",
			slug: "admin",
			bio: "Static author placeholder before connecting to the Rust backend.",
			avatar: null,
		},
	};

	if (templateId === "author") {
		return [author as unknown as DbEntry<Record<string, unknown>>];
	}
	if (templateId === "blogPost") {
		const post: DbEntry<Post> = {
			_id: "static-post-1",
			templateId: "blogPost",
			createdAt: now,
			updatedAt: now,
			tags: ["static"],
			fields: {
				title: "Welcome to Field Notes (Static Mode)",
				slug: "welcome-static",
				excerpt: "Frontend is running in static mode without Draftbase API key.",
				body: "This is a static placeholder post. You can connect this frontend to your Rust backend at http://localhost:3500.",
				publishedDate: now,
				cover: null,
				author: { _id: author._id, fields: author.fields },
			},
		};
		return [post as unknown as DbEntry<Record<string, unknown>>];
	}
	if (templateId === "faq") {
		const faq: DbEntry<Faq> = {
			_id: "static-faq-1",
			templateId: "faq",
			createdAt: now,
			updatedAt: now,
			tags: [],
			fields: {
				question: "Is this running in static mode?",
				answer: "Yes, DRAFTBASE_API_KEY is not set so static placeholder data is used.",
				order: 1,
			},
		};
		return [faq as unknown as DbEntry<Record<string, unknown>>];
	}
	return [];
}

/** Published posts, newest first. */
export async function getPosts(): Promise<DbEntry<Post>[]> {
	const posts = await getAll<Post>("blogPost");
	return posts.sort(
		(a, b) =>
			new Date(b.fields.publishedDate ?? b.createdAt).getTime() -
			new Date(a.fields.publishedDate ?? a.createdAt).getTime(),
	);
}

/** Prefixes a path with the configured `base`, so links work on a GitHub Pages project site. */
export function url(path = ""): string {
	return import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + path.replace(/^\//, "");
}

export function formatDate(value: string | undefined): string {
	if (!value) return "";
	return new Date(value).toLocaleDateString("en-US", {
		year: "numeric",
		month: "long",
		day: "numeric",
	});
}

export interface Media {
	url?: string | null;
	altText?: string;
}

export interface Author {
	name: string;
	slug: string;
	bio: string;
	avatar?: Media | null;
}

export interface Faq {
	question: string;
	answer: string;
	order?: number;
}

export interface Post {
	title: string;
	slug: string;
	excerpt: string;
	body: string;
	cover?: Media | null;
	publishedDate?: string;
	/** Resolved to the full author entry by `include: 1`. */
	author?: { _id: string; fields: Author } | null;
}
