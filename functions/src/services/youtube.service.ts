import { Service } from "typedi";
import axios from 'axios';
import { type Channel, type SearchChannelResult } from '../models/Channel';
import { detectLanguage } from '../models/Language';
import { flatMap } from 'lodash';
import moment from 'moment';
import { Video } from '../models';

const ytKey = 'AIzaSyB03cnVFvIbhka6p9ah49_MCBBQwNb57_Q';

@Service()
export class YoutubeService {

  // retrives all playlists for a channel
  async getAllPlaylists(
    channels: Channel[],
    additionalPlaylists: string[] = []
  ): Promise<any[]> {
    const channelIds = [...channels.map((channel) => channel.id), ...additionalPlaylists];
    const results = await Promise.all(channelIds.map((id) => this.getChannelPlaylists(id)));
    return flatMap(results);
  }

  async getChannelPlaylists(channelId: string): Promise<any[]> {
    try {
      const url = this.getChannelPlaylistUrl(channelId);
      const response = await axios.get(url);

      if (!response.data.items) {
        return [];
      }

      const playlists = response.data.items;

      const detailedPlaylists = await Promise.all(
        playlists.map(async (playlist: any) => {
          const {
            id,
            snippet: { thumbnails, title },
            contentDetails
          } = playlist;
          return {
            title,
            image: thumbnails.medium.url,
            id,
            numOfVideos: contentDetails.itemCount,
            language: detectLanguage(title)
          };
        })
      );

      return detailedPlaylists;
    } catch (error) {
      console.log(`Error fetching playlists for channel ${channelId}:`, error);
      return [];
    }
  }

  async getPlaylistByChanelId(channelId: string): Promise<[]> {
    const url = this.getChannelPlaylistUrl(channelId);
    const response = await axios.get(url);
    return response.data.items.map((item: any) => item.snippet);
  }

  hasPicture(url: string): boolean {
    return !url.includes('no_thumbnail');
  }

  private getChannelPlaylistUrl(channelId: string): string {
    return `https://www.googleapis.com/youtube/v3/playlists?part=snippet%2CcontentDetails&order=date&channelId=${channelId}&maxResults=1000&key=${ytKey}`;
  }

  private playlistVideosUrl(id: string, maxResults: number = 1000): string {
    return `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${id}&maxResults=${maxResults}&key=${ytKey}`;
  }

  async getLatestChannelVideos(
    channelId: string,
    maxResults: number = 20
  ): Promise<Video[]> {
    try {
      const channel = await this.getChannelById(channelId);
      if (!channel || !channel.uploadsPlaylistId) return [];
      return await this.getPlaylistVideos(channel.uploadsPlaylistId, maxResults);
    } catch (error) {
      console.error(`Error fetching latest videos for channel ${channelId}:`, error);
      return [];
    }
  }

  getAverageTime(totalVideos: number) {
    const AVG = 0.4; // 0.4 heure
    return Math.round(AVG * totalVideos);
  }

  async getPlaylistVideos(
    playlistId: string,
    maxResults: number = 1000
  ): Promise<Video[]> {
    moment.locale('fr');
    try {
      const videos = await axios.get(this.playlistVideosUrl(playlistId, maxResults));
      const { items } = videos.data;

      const videoList = (items as any[]).map(({ snippet }) => {
        const {
          title,
          thumbnails,
          description,
          publishedAt,
          resourceId: { videoId }
        } = snippet;
        return {
          id: videoId,
          title,
          description,
          picture: (thumbnails.medium || {}).url,
          publishDate: publishedAt,
          publishedAt: moment(publishedAt).fromNow(),
          url: `https://www.youtube.com/embed/${videoId}`
        };
      });

      const videoIds = videoList.map((v: any) => v.id);
      const stats = await this.getVideosStatistics(videoIds);

      return videoList.map((v: any) => ({
        ...v,
        statistics: stats[v.id] || {},
        viewCount: stats[v.id]?.viewCount ? parseInt(stats[v.id].viewCount, 10) : 0
      }));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  private async getVideosStatistics(videoIds: string[]): Promise<Record<string, any>> {
    if (videoIds.length === 0) return {};

    const chunks = [];
    for (let i = 0; i < videoIds.length; i += 50) {
      chunks.push(videoIds.slice(i, i + 50));
    }

    const statsMap: Record<string, any> = {};

    await Promise.all(
      chunks.map(async (chunk) => {
        try {
          const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
            params: {
              part: 'statistics',
              id: chunk.join(','),
              key: ytKey
            }
          });
          response.data.items.forEach((item: any) => {
            statsMap[item.id] = item.statistics;
          });
        } catch (e) {
          console.error('Error fetching video statistics', e);
        }
      })
    );
    return statsMap;
  }

  async getChannelVideosSince(channelId: string, since: Date): Promise<Video[]> {
    const allVideos: any[] = [];
    let pageToken: string | undefined;

    do {
      try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
          params: {
            part: 'snippet',
            channelId,
            type: 'video',
            order: 'date',
            publishedAfter: since.toISOString(),
            maxResults: 50,
            key: ytKey,
            ...(pageToken ? { pageToken } : {})
          }
        });

        const items = response.data.items ?? [];
        allVideos.push(...items.map((item: any) => ({
          id: item.id.videoId,
          title: item.snippet.title,
          description: item.snippet.description,
          picture: item.snippet.thumbnails?.medium?.url ?? '',
          publishDate: item.snippet.publishedAt,
          publishedAt: item.snippet.publishedAt,
          url: `https://www.youtube.com/embed/${item.id.videoId}`
        })));

        pageToken = response.data.nextPageToken;
      } catch (error) {
        console.error(`Error fetching videos since ${since.toISOString()} for channel ${channelId}:`, error);
        break;
      }
    } while (pageToken);

    return allVideos;
  }

  async searchChannels(
    searchQuery: string
  ): Promise<SearchChannelResult[] | undefined> {
    try {
      const searchResponse = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: searchQuery,
          type: 'channel',
          key: ytKey,
          maxResults: 50
        }
      });
      return searchResponse.data.items
        ? searchResponse.data.items.map(({ snippet }: any) => snippet)
        : [];
    } catch (error) {
      return undefined;
    }
  }

  async searchVideos(query: string): Promise<any[]> {
    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: query,
          type: 'video',
          key: ytKey,
          maxResults: 10
        }
      });
      return response.data.items.map((item: any) => ({
        videoId: item.id.videoId,
        value: item.snippet.title,
        title: item.snippet.title,
        description: item.snippet.description,
        channelTitle: item.snippet.channelTitle,
        thumbnails: item.snippet.thumbnails
      }));
    } catch (error) {
      return [];
    }
  }

  private async searchVideosInChannel(query: string, channelId: string): Promise<any[]> {
    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: query,
          channelId: channelId,
          type: 'video',
          key: ytKey,
          maxResults: 5
        }
      });
      return response.data.items.map((item: any) => ({
        id: item.id.videoId,
        value: item.snippet.title,
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails?.default?.url
      }));
    } catch (error) {
      return [];
    }
  }

  async searchVideosInChannels(query: string, channelIds: string[]): Promise<any[]> {
    if (!channelIds || channelIds.length === 0) return [];
    const targetChannels = channelIds.slice(0, 5);
    const results = await Promise.all(targetChannels.map((id) => this.searchVideosInChannel(query, id)));
    return results.flat();
  }

  async fetchPlaylistDetails(playlistId: string, channelId: string) {
    try {
      const playlistResponse = await axios.get('https://www.googleapis.com/youtube/v3/playlists', {
        params: {
          part: 'contentDetails,snippet',
          id: playlistId,
          type: 'playlist',
          key: ytKey,
          channelId: channelId
        }
      });
      const playlistDetails = playlistResponse.data.items[0];
      return { contentDetails: playlistDetails?.contentDetails, snippet: playlistDetails?.snippet };
    } catch (error) {
      console.log(`Error fetching details for playlist ${playlistId}:`, error);
    }
  }

  async getVideoDetails(videoId: string): Promise<VideoDetails | null> {
    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,contentDetails,statistics',
          id: videoId,
          key: ytKey
        }
      });
      const item = response.data.items?.[0];
      if (!item) return null;
      const { snippet, contentDetails, statistics } = item;
      return {
        title: snippet.title,
        description: snippet.description,
        channelTitle: snippet.channelTitle,
        publishedAt: moment(snippet.publishedAt).fromNow(),
        publishDate: snippet.publishedAt,
        duration: this.parseDuration(contentDetails.duration),
        durationSeconds: this.parseDurationSeconds(contentDetails.duration),
        viewCount: parseInt(statistics.viewCount ?? '0', 10),
        likeCount: parseInt(statistics.likeCount ?? '0', 10),
        thumbnail: snippet.thumbnails?.medium?.url ?? ''
      };
    } catch {
      return null;
    }
  }

  private parseDuration(iso: string): string {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return iso;
    const h = match[1] ? `${match[1]}h ` : '';
    const m = match[2] ? `${match[2]}m ` : '';
    const s = match[3] ? `${match[3]}s` : '';
    return `${h}${m}${s}`.trim();
  }

  private parseDurationSeconds(iso: string): number {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    return (
      parseInt(match[1] ?? '0') * 3600 + parseInt(match[2] ?? '0') * 60 + parseInt(match[3] ?? '0')
    );
  }

  async getChannels(channelIds: string[]) {
    return await Promise.all(channelIds.map((id) => this.getChannelById(id)));
  }

  async getChannelById(channelId: string): Promise<Channel | undefined> {
    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/channels', {
        params: {
          part: 'snippet,contentDetails,statistics',
          id: channelId,
          key: ytKey
        }
      });

      if (response.data.items && response.data.items.length > 0 && !!response.data.items[0]) {
        const { snippet, statistics, contentDetails, ...channel } = response.data.items[0];
        let channelImage = '';
        if (channel) {
          if (snippet.thumbnails.high?.url) {
            channelImage = snippet.thumbnails.high.url;
          } else if (snippet.thumbnails.medium?.url) {
            channelImage = snippet.thumbnails.medium.url;
          } else if (snippet.thumbnails.standard?.url) {
            channelImage = snippet.thumbnails.standard.url;
          } else {
            channelImage = snippet.thumbnails.default?.url;
          }
        }
        return {
          id: channel.id,
          title: snippet.title,
          description: snippet.description,
          thumbnail: channelImage,
          subscriberCount: statistics.subscriberCount,
          videoCount: statistics.videoCount,
          viewCount: statistics.viewCount,
          uploadsPlaylistId: contentDetails.relatedPlaylists.uploads
        };
      }
      return undefined;
    } catch (error) {
      console.log(`Error fetching channel ${channelId}:`, error);
      throw error;
    }
  }

}

export interface VideoDetails {
  title: string;
  description: string;
  channelTitle: string;
  publishedAt: string;
  publishDate: string;
  duration: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  thumbnail: string;
}
