/** Turns a YouTube or Vimeo page link into its embeddable player address, or null. */
export function getEmbedUrl(link) {
  if (!URL.canParse(link)) return null;
  const url = new URL(link);
  const host = url.hostname.replace(/^(www|m)\./, '');
  const segments = url.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be' || host === 'youtube.com') {
    const id = host === 'youtu.be' ? segments[0] : url.searchParams.get('v') ?? segments[1];
    return /^[\w-]{11}$/.test(id ?? '') ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (host === 'vimeo.com') {
    const id = segments.find((segment) => /^\d+$/.test(segment));
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }
  return null;
}
