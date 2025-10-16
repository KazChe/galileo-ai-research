import { OpenAI } from "openai";
import { GalileoLogger, getLogger, init, GalileoScorers, enableMetrics} from "galileo";

import dotenv from "dotenv";
dotenv.config();

// Initialize Galileo with project and log stream names
init({
  projectName: "newton-first-law",
  logStreamName: "newton-first-law-log-stream",
});

(async () => {
  // Initialize the OpenAI client
  const openai = new OpenAI();

  const prompt = "Explain the following topic succinctly: Newton's First Law";
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ content: prompt, role: "system" }],
  });

  const answer: string = response.choices[0].message.content?.trim() ?? "";

  // Define tags and metadata
  const tags = ["newton", "test", "new-version"];
  const metadata = {
    experimentNumber: "1.0.1",
    promptVersion: "1.0.1",
    field: "physics",
    purpose: "learning-kimia-newton-first-law-v1.0.1"
  };

  // Initialize logger
  const logger = new GalileoLogger();


  // Initialize a new Trace and start listening for logs to add to it
  const trace = logger.startTrace({
    input: prompt,
    tags: tags,
    metadata: metadata,
  });

  // Create a span to log LLM outputs. This is captured by the Trace
  logger.addLlmSpan({
    input: [{ role: "system", content: prompt }],
    output: response.choices[0].message.content ?? "",
    model: "gpt-4o",
    tags: tags,
    metadata: metadata,
  });

  // Close the Trace and push captured logs to it
  logger.conclude({ output: answer });
  await logger.flush();

  // Show Galileo information after the response
    const galileoLogger = getLogger();
    const galileoConsoleUrl = (process.env.GALILEO_CONSOLE_URL ??
                               "https://app.galileo.ai").replace(/\/+$/, "");
    const projectUrl = `${galileoConsoleUrl}/project/${galileoLogger.client.projectId}`;
    const logStreamUrl = `${projectUrl}/log-streams/${galileoLogger.client.logStreamId}`;

    console.log();
    console.log("🚀 GALILEO LOG INFORMATION:");
    console.log(`🔗 Project   : ${projectUrl}`);
    console.log(`📝 Log Stream: ${logStreamUrl}`);
})();
