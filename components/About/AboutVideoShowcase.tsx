"use client";

const videoStories = [
  {
    id: "ceo-message",
    videoId: "4suFR8UZscY",
    title: "Spark in Scrap | TEDxNHVPS Youth",
    description:
      "Nayan explains how nGreenTech began and why young climate leaders are crucial for India’s zero e-waste future.",
  },
  {
    id: "mission-recap",
    videoId: "MrJlOsCStQw",
    title: "nGreenTech Mission Highlights",
    description:
      "Exclusive interview with 11-year-old Nayan Adithya, founder of an e-waste management company, on his motivation and vision for a cleaner planet.",
  },
];

const AboutVideoShowcase = () => {
  return (
    <div className="mt-10 grid max-w-4xl gap-6 sm:grid-cols-2 lg:gap-8">
      {videoStories.map((video) => (
        <VideoStoryCard key={video.id} video={video} />
      ))}
    </div>
  );
};

type VideoStory = (typeof videoStories)[number];

const VideoStoryCard = ({ video }: { video: VideoStory }) => {
  const embedUrl = `https://www.youtube.com/embed/${video.videoId}?rel=0`;

  return (
    <article className="flex flex-col gap-4">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-two">
        <iframe
          src={embedUrl}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold leading-snug text-dark">
          {video.title}
        </h3>
        <p className="text-sm leading-relaxed text-body-color">
          {video.description}
        </p>
      </div>
    </article>
  );
};

export default AboutVideoShowcase;
