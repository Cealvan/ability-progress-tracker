/**
 * Converts a standard YouTube video URL into a valid embeddable URL.
 * Handles various formats (e.g., watch?v=, youtu.be/, /embed/).
 * @param url The video URL to convert.
 * @returns The embeddable URL, or the original URL if it's not a recognizable YouTube link.
 */
export const getEmbedUrl = (url: string): string => {
  if (!url) return '';

  // Extracts video ID from formats:
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - https://www.youtube.com/embed/VIDEO_ID
  const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const youtubeMatch = url.match(youtubeRegex);
  
  if (youtubeMatch && youtubeMatch[1]) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
  }

  // If no match is found, return the original URL.
  // This allows for embedding from other services that use a simple /embed/ path.
  return url;
};
