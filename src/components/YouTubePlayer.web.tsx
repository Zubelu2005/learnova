// Plays a YouTube video on the web version: YouTube's own player in a frame.
// The browser tells YouTube which site it is on, so nothing else is needed.

export function YouTubePlayer({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      src={`https://www.youtube.com/embed/${id}?playsinline=1&rel=0`}
      title={title}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      style={{ width: '100%', height: '100%', border: 0, display: 'block', backgroundColor: '#000000' }}
    />
  );
}
