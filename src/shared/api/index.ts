import type { Backend } from './backend';
import { mockBackend } from './mockBackend';
import { supabaseBackend, supabaseConfigured } from './supabaseBackend';

export const api: Backend = supabaseConfigured ? supabaseBackend : mockBackend;

export type { Backend, NewStory, ShareKey } from './backend';
