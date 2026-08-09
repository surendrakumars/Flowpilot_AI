import { z } from 'zod';
import { env } from 'process';

export const aiTaskSchema = z.object({
  title: z.string(),
  description: z.string(),
  priority: z.string().optional(),
  status: z.string(),
});

export const aiResponseSchema = z.array(aiTaskSchema);

export type AiTask = z.infer<typeof aiTaskSchema>;

export class AiService {
  private static async queryHuggingFace(prompt: string, maxRetries = 3): Promise<{ source: string, tasks: AiTask[] }> {
    const hfToken = env.HF_TOKEN;
    const hfModel = env.HF_MODEL || 'meta-llama/Llama-3.1-8B-Instruct';

    if (!hfToken) {
      throw new Error('HF_TOKEN is not configured');
    }

    const apiUrl = `https://api-inference.huggingface.co/models/${hfModel}`;
    
    // We strictly instruct the model to return JSON only
    const strictPrompt = `
      You are an expert software project manager.
      Given the following project description, generate a list of structured development tasks.
      Return the tasks strictly as a JSON array of objects. Do not include markdown blocks, explanation, or any other text in your response, just the raw JSON array.
      Each object MUST have: 'title' (string), 'description' (string), 'priority' (string), and 'status' (string, exactly "Todo").
      
      Project Description:
      "${prompt}"
    `;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${hfToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: strictPrompt,
            parameters: {
              max_new_tokens: parseInt(env.HF_MAX_TOKENS || '4000', 10),
              return_full_text: false,
              temperature: 0.1, // Low temperature for more deterministic JSON output
            },
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          if (response.status === 429) {
            console.warn(`[AI Service] Rate limited on attempt ${attempt}. Retrying...`);
            await new Promise(res => setTimeout(res, 2000 * attempt)); // Exponential backoff
            continue;
          }
          throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        
        let outputText = '';
        if (Array.isArray(data) && data[0]?.generated_text) {
           outputText = data[0].generated_text;
        } else {
           throw new Error('Unexpected response format from Hugging Face');
        }

        // Clean up the output to extract JSON (sometimes models still wrap in markdown despite instructions)
        outputText = outputText.replace(/```json/g, '').replace(/```/g, '').trim();

        // Attempt to parse and validate
        const parsedJson = JSON.parse(outputText);
        const validated = aiResponseSchema.parse(parsedJson);
        
        return { source: 'huggingface', tasks: validated };

      } catch (err: any) {
        console.error(`[AI Service] Attempt ${attempt} failed:`, err.message);
        
        if (attempt === maxRetries) {
          console.warn('[AI Service] Max retries reached or API unreachable. Using fallback mock data.');
          return {
            source: 'fallback',
            tasks: [
              {
                title: "Design " + prompt.substring(0, 10) + "...",
                description: "Create initial designs based on requirements.",
                priority: "High",
                status: "Todo"
              },
              {
                title: "Setup infrastructure",
                description: "Initialize repository and configure CI/CD.",
                priority: "Medium",
                status: "Todo"
              }
            ]
          };
        }
      }
    }
    throw new Error('Unexpected end of retries');
  }

  public static async generateTasks(description: string): Promise<{ source: string, tasks: AiTask[] }> {
    return this.queryHuggingFace(description);
  }
}
