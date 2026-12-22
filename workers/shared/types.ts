import type { InferEnv, UnwrapConfig } from 'cf/config';
import type micropub from '../micropub/cloudflare.config';
import type oembed from '../oembed/cloudflare.config';
import type webmention from '../webmention/cloudflare.config';

/** The bindings a Worker receives, read from its own `cloudflare.config.ts`. */
type Bindings<Config> =
  UnwrapConfig<Config> extends { worker: infer Worker } ? InferEnv<UnwrapConfig<Worker>> : never;

export interface WebmentionRow {
  id: number;
  source: string;
  target: string;
  status: 'pending' | 'verified' | 'rejected';
  mention_type: 'reply' | 'like' | 'repost' | 'bookmark' | 'mention';
  author_url: string | null;
  author_name: string | null;
  author_photo: string | null;
  content: string | null;
  content_html: string | null;
  published_at: string | null;
  received_at: string;
  verified_at: string | null;
}

export interface MicropubBindings extends Bindings<typeof micropub> {
  GITHUB_TOKEN: string;
}

export type OembedBindings = Bindings<typeof oembed>;

export type WebmentionBindings = Bindings<typeof webmention>;

// Re-export for convenience in worker entry files.
export type Json = string | number | boolean | null | { [k: string]: Json } | Json[];
