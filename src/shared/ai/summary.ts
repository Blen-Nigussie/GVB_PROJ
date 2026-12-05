import { sectionLabel } from '../catalog';
import type { Passport, SectionId } from '../types';

export function summarize(p: Passport, visible: SectionId[]): string {
  const parts = visible
    .filter((id) => p.sections[id]?.trim())
    .map((id) => `${sectionLabel(id, 'en')}: ${p.sections[id].trim().replace(/\.$/, '')}.`);
  if (!parts.length) return 'Nothing has been shared with your service yet.';
  return parts.join(' ');
}
