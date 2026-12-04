export function buildReportDraft(contentLink: string, reason: string): string {
  const link = contentLink.trim() || "[content link]";
  const briefReason = reason.trim() || "[brief reason]";

  return `Hello, I’m reporting this content for review: ${link}. It involves ${briefReason}. Please review it under TikTok’s policies. Thank you.`;
}
