import { Service } from "typedi";
import { FirestoreService } from "./firestore.service";
import { DB_COLLECTIONS } from "../config/firebase";
import { YoutubeService } from "./youtube.service";
import { Channel, Video } from "../models";
import { VideoEnrichementService } from "./video-enrichement.service";

@Service()
export class FeedMakerService {
  constructor(
    private readonly firestoreService: FirestoreService,
    private readonly youtubeService: YoutubeService,
    private readonly videoEnrichementService: VideoEnrichementService,
  ) {}

  async buildFeed() {
    let videos: Video[] = [];
    const channels: Channel[] = await this.firestoreService.get({
      collection: DB_COLLECTIONS.CHANNELS,
      id: "channels",
    });

    const lastFetched = await this.firestoreService.get<{ lastRun: number }>({
      collection: DB_COLLECTIONS.CRON_JOBS,
      id: "feed_maker",
    });

    for (const channel of channels) {
      const channelVideos = await this.youtubeService.getChannelVideosSince(
        channel.id,
        new Date(lastFetched?.lastRun ?? Date.now()),
      );
      for (const video of channelVideos) {
        const enrichedVideo =
          await this.videoEnrichementService.enrichVideo(video);
        videos.push(enrichedVideo);
      }
    }

    if (videos.length) {
      await this.firestoreService.upsertMany({
        collection: DB_COLLECTIONS.FEED,
        data: videos.map((video) => ({
          id: video.id,
          data: video,
        })),
      });
    }

    return videos;
  }
}
