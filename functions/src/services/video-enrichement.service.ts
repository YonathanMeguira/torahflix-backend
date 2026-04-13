import { Service } from "typedi";
import { Video } from "../models";
import { OpenAIService } from "./openai.service";
import { YoutubeService } from "./youtube.service";

@Service()
export class VideoEnrichementService {
  constructor(
    private readonly openaiService: OpenAIService,
    private youtubeService: YoutubeService,
  ) {}

  async enrichVideo(video: Video): Promise<Video> {
    const videoDetails = await this.youtubeService.getVideoDetails(video.id);
    const prompt = `I will give you a video title, description, duration, number of views and likes. I want you to analyze this information and return a JSON object with this exact format: {
    "score": number, // a score between 0 and 100 representing the potential interest of this video for our audience
    "tags": string[], // a list of relevant tags for this video
    "relevantAge": string[] // a list of relevant age groups for this video (from current values : [5,7], [8,12], [13,17], adultes).
    
    here is the video information:
    title: ${video.title}
    description: ${videoDetails?.description}
    duration: ${videoDetails?.duration}
    likes: ${videoDetails?.likeCount}
    views: ${videoDetails?.viewCount}


    once you're done make you're sure the JSON object is properly formatted.

    only return the JSON object, do not add any other text.
    `;

    const response = (await this.openaiService.query(prompt)).trim();
    try {
      const parsedResponse = JSON.parse(response);
      return {
        ...video,
        ...videoDetails,
        ...parsedResponse,
      };
    } catch (error) {
      console.error("Error parsing OpenAI response:", error);
      return video; // Return the original video if parsing fails
    }
  }
}
