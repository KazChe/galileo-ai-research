import { OpenAI } from "openai";
import { flush, getLogger, init, wrapOpenAI, GalileoScorers, enableMetrics } from "galileo";
import dotenv from "dotenv";

// Load the environment variables
dotenv.config();

// Set the project and Log stream, these are created if they don't exist.
// You can also set these using the GALILEO_PROJECT and GALILEO_LOG_STREAM
// environment variables.
init({
  projectName: "EvaluationWithContextAdherence",
  logStreamName: "EvaluationWithContextAdherenceLogStream",
});

// Create an OpenAI wrapper
const openai = wrapOpenAI(new OpenAI());

// // Define a system prompt with guidance
// const systemPrompt = `
// You are a helpful assistant that wants to provide a user as much
// information as possible. Avoid saying I don't know.
// `;

const relevantDocuments = [
    `
    Galileo is the fastest way to ship reliable apps.
    Galileo brings automation and insight to AI
    evaluations so you can ship with confidence.
    `,
    `
    Galileo has Automated evaluations
    Eliminate 80% of evaluation time by replacing manual reviews
    with high-accuracy, adaptive metrics. Test your AI features,
    offline and online, and bring CI/CD rigor to your AI workflows.
    `,
    `
    Galileo allows Rapid iteration
    Ship iterations 20% faster by automating testing numerous
    prompts and models. Find the best performance for any given
    test set. When something breaks, Galileo helps identify
    failure modes and root cause.
    `
];

// Define a system prompt with guidance
const systemPrompt = `
You are a helpful assistant that wants to provide a user
as much information as possible. Avoid saying I don't know.

Here is some relevant information:
${relevantDocuments}
`;

// Define a user prompt with a question
const userPrompt = "Describe Galileo";

(async () => {
  // Enable context adherence
  await enableMetrics({
    projectName: process.env.GALILEO_PROJECT ?? "EvaluationWithContextAdherence",
    logStreamName: process.env.GALILEO_LOG_STREAM ?? "EvaluationWithContextAdherenceLogStream",
    metrics: [GalileoScorers.ContextAdherence],
  });

  // Send a request to the LLM
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  // Log the response
  console.log(response.choices[0].message.content);

  // Flush logs before exiting
  await flush();

  // Show Galileo information after the response
  const galileoLogger = getLogger();
  const galileoConsoleUrl = (process.env.GALILEO_CONSOLE_URL ?? "https://app.galileo.ai").replace(/\/+$/, "");
  const projectUrl = `${galileoConsoleUrl}/project/${galileoLogger.client.projectId}`;
  const logStreamUrl = `${projectUrl}/log-streams/${galileoLogger.client.logStreamId}`;

  console.log();
  console.log("🚀 GALILEO LOG INFORMATION:");
  console.log(`🔗 Project   : ${projectUrl}`);
  console.log(`📝 Log Stream: ${logStreamUrl}`);
})();
