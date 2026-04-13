import { Service } from "typedi";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "../config";

export enum LLM_Model {
  gpt_4_o_mini = "gpt-4o-mini",
  gpt_4_1_mini = "gpt-4.1-mini",
}

@Service()
export class OpenAIService {
  private get instance() {
    return new OpenAI({ apiKey: OPENAI_API_KEY.value() });
  }

  async query(
    prompt: string,
    model: LLM_Model = LLM_Model.gpt_4_1_mini,
  ): Promise<string> {
    const response = await this.instance.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content ?? "";
  }

}
