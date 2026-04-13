import { Service } from "typedi";
import { Response } from "express";
import { FeedMakerService } from "../services/feed-maker.service";

@Service()
export class ProjectController {
  constructor(private readonly feedService: FeedMakerService) {}

  async buildFeed(res: Response): Promise<void> {
    try {
      const feed = await this.feedService.buildFeed();
      res.status(200).json(feed);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Erreur lors de la récupération des projets." });
    }
  }
}
