import { getSiteData } from "@/lib/cms";
import type { VideoAsset } from "@/lib/media";

function youtubeEmbedUrl(id: string) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    loop: "1",
    playlist: id, // required for `loop` to work on a single video
    controls: "0",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

/** Decorative, muted, looping video that covers its positioned parent. */
export async function BackgroundVideo({ video }: { video: VideoAsset }) {
  const { copy: uiCopy } = await getSiteData();

  if ("youtubeId" in video) {
    return (
      <div className="video-cover" aria-hidden="true">
        <iframe
          src={youtubeEmbedUrl(video.youtubeId)}
          title={uiCopy["components__ui__background-video"]["text_1"]}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={-1}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <video
      className="media-fill background-video"
      src={video.src}
      poster={video.poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}
