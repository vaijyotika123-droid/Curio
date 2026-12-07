
/* eslint-disable @typescript-eslint/no-explicit-any */
import { mkdir, writeFile } from "node:fs/promises";

import {
  CONNECT_V3_PROMPT_VERSION,
  CONNECT_V3_SYSTEM_PROMPT,
  CONNECT_V4_PROMPT_VERSION,
  CONNECT_V4_SYSTEM_PROMPT,
  CONNECT_V5_PROMPT_VERSION,
  CONNECT_V5_SYSTEM_PROMPT,
  CONNECT_V6_PROMPT_VERSION,
  CONNECT_V6_SYSTEM_PROMPT,
  buildV3UserPrompt,
  buildV4UserPrompt,
  buildV5UserPrompt,
  buildV6UserPrompt,
} from "./connect-prompts.ts";

import {
  TEST_CASES,
  type TestCase,
} from "./connect-test-cases.ts";

const MODEL = "gemini-3.5-flash-lite";
const MAX_OUTPUT_TOKENS = 8000;
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 4;
const RETRY_DELAYS = [1000, 2000, 4000];
const RATE_LIMIT_RETRY_DELAY_MS = 60_000;
const EVALUATION_DELAY_MS = 5000;

const RETRYABLE_STATUS_CODES = [
  408, 429, 500, 502, 503, 504,
];

const VALID_RELATIONSHIP_TYPES = [
  "reinforces",
  "complements",
  "contrasts",
  "applies",
  "extends",
];

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error(
    "GEMINI_API_KEY is not configured in your terminal."
  );
}

const PROMPTS = [
  {
    name: "V3",
    version: CONNECT_V3_PROMPT_VERSION,
    systemPrompt: CONNECT_V3_SYSTEM_PROMPT,
    buildUserPrompt: buildV3UserPrompt,
  },
  {
    name: "V4",
    version: CONNECT_V4_PROMPT_VERSION,
    systemPrompt: CONNECT_V4_SYSTEM_PROMPT,
    buildUserPrompt: buildV4UserPrompt,
  },
  {
    name: "V5",
    version: CONNECT_V5_PROMPT_VERSION,
    systemPrompt: CONNECT_V5_SYSTEM_PROMPT,
    buildUserPrompt: buildV5UserPrompt,
  },
  {
    name: "V6",
    version: CONNECT_V6_PROMPT_VERSION,
    systemPrompt: CONNECT_V6_SYSTEM_PROMPT,
    buildUserPrompt: buildV6UserPrompt,
  },
];

type PromptConfig = (typeof PROMPTS)[number];

type EvaluationResult = {
  testId: string;
  category: string;
  prompt: string;
  promptVersion: string;
  model: string;
  success: boolean;
  latencyMs: number;
  attempts: number;
  jsonValid: boolean;
  validationPassed: boolean;
  validationErrors: string[];
  connectionCount: number | null;
  tokenUsage: {
    input: number | null;
    output: number | null;
    thinking: number | null;
    total: number | null;
  } | null;
  output: any;
  rawOutput: string | null;
  error: string | null;
};

const wait = (ms: number) =>
  new Promise<void>((resolve) =>
    setTimeout(resolve, ms)
  );

function isNonEmptyString(value: unknown): boolean {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function validateOutput(
  output: any,
  testCase: TestCase
): string[] {
  const errors: string[] = [];

  if (
    !output ||
    typeof output !== "object" ||
    Array.isArray(output)
  ) {
    return ["Output must be a JSON object."];
  }

  const resourceIds = new Set(
    testCase.resources.map((r) => r.resource_id)
  );

  const passageMap = new Map<string, string>();

  for (const resource of testCase.resources) {
    for (const passage of resource.passages) {
      passageMap.set(
        passage.passage_id,
        resource.resource_id
      );
    }
  }

  if (!isNonEmptyString(output.summary)) {
    errors.push("Missing or empty summary.");
  }

  if (
    !Array.isArray(output.shared_themes) ||
    !output.shared_themes.every(isNonEmptyString)
  ) {
    errors.push("Invalid shared_themes.");
  }

  if (!Array.isArray(output.connections)) {
    errors.push("Connections must be an array.");
    return errors;
  }

  if (output.connections.length > 4) {
    errors.push("More than four connections.");
  }

  if (
    output.connections.length === 0 &&
    Array.isArray(output.shared_themes) &&
    output.shared_themes.length > 0
  ) {
    errors.push(
      "Shared themes must be empty when no connections exist."
    );
  }

  const connectedIds = new Set<string>();

  for (
    let index = 0;
    index < output.connections.length;
    index++
  ) {
    const connection = output.connections[index];
    const label = `Connection ${index + 1}`;

    if (!connection || typeof connection !== "object") {
      errors.push(`${label}: Invalid object.`);
      continue;
    }

    if (!isNonEmptyString(connection.title)) {
      errors.push(`${label}: Missing title.`);
    }

    if (!isNonEmptyString(connection.explanation)) {
      errors.push(`${label}: Missing explanation.`);
    }

    if (
      !VALID_RELATIONSHIP_TYPES.includes(
        connection.relationship_type
      )
    ) {
      errors.push(
        `${label}: Invalid relationship type.`
      );
    }

    if (!Array.isArray(connection.resource_ids)) {
      errors.push(`${label}: Missing resource IDs.`);
      continue;
    }

    const ids = new Set<string>(
      connection.resource_ids
    );

    if (ids.size < 2) {
      errors.push(
        `${label}: Fewer than two distinct resources.`
      );
    }

    for (const id of ids) {
      if (!resourceIds.has(id)) {
        errors.push(
          `${label}: Unknown resource ID ${id}.`
        );
      }

      connectedIds.add(id);
    }

    if (!Array.isArray(connection.evidence)) {
      errors.push(`${label}: Missing evidence.`);
      continue;
    }

    const evidenceResourceIds = new Set<string>();

    for (const evidence of connection.evidence) {
      if (!evidence || typeof evidence !== "object") {
        errors.push(`${label}: Invalid evidence.`);
        continue;
      }

      const actualResourceId = passageMap.get(
        evidence.passage_id
      );

      if (!actualResourceId) {
        errors.push(
          `${label}: Unknown passage ${evidence.passage_id}.`
        );
        continue;
      }

      if (actualResourceId !== evidence.resource_id) {
        errors.push(
          `${label}: Passage/resource mismatch.`
        );
        continue;
      }

      if (!ids.has(evidence.resource_id)) {
        errors.push(
          `${label}: Evidence from an unlisted resource.`
        );
        continue;
      }

      if ("excerpt" in evidence) {
        errors.push(
          `${label}: Unexpected excerpt field.`
        );
      }

      evidenceResourceIds.add(evidence.resource_id);
    }

    for (const id of ids) {
      if (!evidenceResourceIds.has(id)) {
        errors.push(
          `${label}: No valid evidence for ${id}.`
        );
      }
    }
  }

  if (!Array.isArray(output.unconnected_resource_ids)) {
    errors.push("Missing unconnected_resource_ids.");
    return errors;
  }

  const unconnectedIds = new Set<string>(
    output.unconnected_resource_ids
  );

  for (const id of unconnectedIds) {
    if (!resourceIds.has(id)) {
      errors.push(`Unknown unconnected resource ${id}.`);
    }

    if (connectedIds.has(id)) {
      errors.push(
        `Resource ${id} is both connected and unconnected.`
      );
    }
  }

  for (const id of resourceIds) {
    if (
      !connectedIds.has(id) &&
      !unconnectedIds.has(id)
    ) {
      errors.push(`Resource ${id} is not accounted for.`);
    }
  }

  return errors;
}

async function callGemini(
  systemPrompt: string,
  userPrompt: string,
  onAttempt: (attempt: number) => void
) {
  let lastError = "Unknown API error.";

  for (
    let attempt = 1;
    attempt <= MAX_ATTEMPTS;
    attempt++
  ) {
    onAttempt(attempt);

    let response: Response;

    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          signal: AbortSignal.timeout(
            REQUEST_TIMEOUT_MS
          ),
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY!,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: userPrompt }],
              },
            ],
            generationConfig: {
              maxOutputTokens: MAX_OUTPUT_TOKENS,
              responseMimeType: "application/json",
            },
          }),
        }
      );
    } catch (error) {
      lastError =
        error instanceof Error
          ? error.message
          : String(error);

      if (attempt === MAX_ATTEMPTS) break;

      console.log(
        `  Network error. Retrying (${attempt}/${MAX_ATTEMPTS})...`
      );

      await wait(RETRY_DELAYS[attempt - 1]);
      continue;
    }

    if (!response.ok) {
      const details = await response.text();

      lastError =
        `Gemini API error (${response.status}): ${details}`;

      if (
        !RETRYABLE_STATUS_CODES.includes(
          response.status
        )
      ) {
        throw new Error(lastError);
      }

      if (attempt === MAX_ATTEMPTS) break;

      const retryDelay =
        response.status === 429
          ? RATE_LIMIT_RETRY_DELAY_MS
          : RETRY_DELAYS[attempt - 1];

      console.log(
        `  HTTP ${response.status}. Retrying in ${
          retryDelay / 1000
        } seconds...`
      );

      await wait(retryDelay);
      continue;
    }

    const result = await response.json();
    const candidate = result.candidates?.[0];

    const text = candidate?.content?.parts
      ?.map(
        (part: { text?: string }) =>
          part.text ?? ""
      )
      .join("");

    if (
      candidate?.finishReason !== "STOP" ||
      !text ||
      result.promptFeedback?.blockReason
    ) {
      throw new Error(
        `Gemini did not finish normally: ${
          candidate?.finishReason ?? "UNKNOWN"
        }`
      );
    }

    return {
      text,
      usage: result.usageMetadata ?? null,
    };
  }

  throw new Error(lastError);
}

async function evaluate(
  testCase: TestCase,
  prompt: PromptConfig
): Promise<EvaluationResult> {
  const startedAt = performance.now();

  const result: EvaluationResult = {
    testId: testCase.id,
    category: testCase.category,
    prompt: prompt.name,
    promptVersion: prompt.version,
    model: MODEL,
    success: false,
    latencyMs: 0,
    attempts: 0,
    jsonValid: false,
    validationPassed: false,
    validationErrors: [],
    connectionCount: null,
    tokenUsage: null,
    output: null,
    rawOutput: null,
    error: null,
  };

  try {
    const response = await callGemini(
      prompt.systemPrompt,
      prompt.buildUserPrompt(testCase.resources),
      (attempt) => {
        result.attempts = attempt;
      }
    );

    result.rawOutput = response.text;

    if (response.usage) {
      result.tokenUsage = {
        input:
          response.usage.promptTokenCount ?? null,
        output:
          response.usage.candidatesTokenCount ?? null,
        thinking:
          response.usage.thoughtsTokenCount ?? null,
        total:
          response.usage.totalTokenCount ?? null,
      };
    }

    try {
      result.output = JSON.parse(response.text);
      result.jsonValid = true;
    } catch {
      throw new Error("Response is not valid JSON.");
    }

    result.validationErrors = validateOutput(
      result.output,
      testCase
    );

    result.validationPassed =
      result.validationErrors.length === 0;

    result.connectionCount = Array.isArray(
      result.output?.connections
    )
      ? result.output.connections.length
      : null;

    result.success = result.validationPassed;
  } catch (error) {
    result.error =
      error instanceof Error
        ? error.message
        : String(error);
  } finally {
    result.latencyMs = Math.round(
      performance.now() - startedAt
    );
  }

  return result;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;

  return Math.round(
    values.reduce((sum, value) => sum + value, 0) /
      values.length
  );
}

function summarize(
  results: EvaluationResult[],
  selectedPrompts: PromptConfig[] = PROMPTS
) {
  return selectedPrompts.map((prompt) => {
    const rows = results.filter(
      (r) => r.prompt === prompt.name
    );

    const completed = rows.filter(
      (r) => r.rawOutput !== null
    );

    const successful = rows.filter(
      (r) => r.success
    );

    return {
      prompt: prompt.name,
      totalTests: rows.length,
      completedResponses: completed.length,
      validJSON: rows.filter((r) => r.jsonValid).length,
      validationPassed: successful.length,
      failedTests: rows.length - successful.length,
      avgLatencyMs: average(
        successful.map((r) => r.latencyMs)
      ),
      avgInputTokens: average(
        completed.flatMap((r) =>
          r.tokenUsage?.input != null
            ? [r.tokenUsage.input]
            : []
        )
      ),
      avgOutputTokens: average(
        completed.flatMap((r) =>
          r.tokenUsage?.output != null
            ? [r.tokenUsage.output]
            : []
        )
      ),
      avgTotalTokens: average(
        completed.flatMap((r) =>
          r.tokenUsage?.total != null
            ? [r.tokenUsage.total]
            : []
        )
      ),
    };
  });
}

function buildReport(
  results: EvaluationResult[],
  testCases: TestCase[],
  selectedPrompts: PromptConfig[]
): string {
  const promptNames = selectedPrompts.map(
    (prompt) => prompt.name
  );

  const tableHeader =
    `| Metric | ${promptNames.join(" | ")} |`;

  const tableDivider =
    `|---|${promptNames.map(() => "---:").join("|")}|`;

  const lines: string[] = [
    "# Curio Connect — Prompt Evaluation",
    "",
    `Model: ${MODEL}`,
    `Date: ${new Date().toISOString()}`,
    `Test cases: ${testCases.length}`,
    `Prompts: ${promptNames.join(", ")}`,
    "Temperature: API default",
    `Maximum output tokens: ${MAX_OUTPUT_TOKENS}`,
    "",
    "## Automated results",
    "",
    tableHeader,
    tableDivider,
  ];

  const summary = summarize(
    results,
    selectedPrompts
  );

  const metrics = [
    "totalTests",
    "completedResponses",
    "validJSON",
    "validationPassed",
    "failedTests",
    "avgLatencyMs",
    "avgInputTokens",
    "avgOutputTokens",
    "avgTotalTokens",
  ] as const;

  for (const metric of metrics) {
    const values = summary.map(
      (row) => row[metric] ?? "N/A"
    );

    lines.push(
      `| ${metric} | ${values.join(" | ")} |`
    );
  }

  lines.push(
    "",
    "## Qualitative review",
    "",
    "Technical validation does not establish semantic correctness.",
    "Expected connections are reference answers, not exhaustive answers.",
    ""
  );

  for (const testCase of testCases) {
    lines.push(
      `### ${testCase.id} — ${testCase.category}`,
      "",
      testCase.description,
      "",
      `**Expected relationship:** ${
        testCase.expectedConnection ??
        "No sufficiently meaningful relationship expected."
      }`,
      "",
      `**Evaluation focus:** ${testCase.evaluationFocus}`,
      "",
      "#### Source passages",
      ""
    );

    for (const resource of testCase.resources) {
      lines.push(`**${resource.title}**`, "");

      for (const passage of resource.passages) {
        lines.push(
          `- ${passage.passage_id}: ${passage.text}`
        );
      }

      lines.push("");
    }

    for (const prompt of selectedPrompts) {
      const result = results.find(
        (r) =>
          r.testId === testCase.id &&
          r.prompt === prompt.name
      );

      if (!result) continue;

      lines.push(
        `#### ${prompt.name} output`,
        "",
        `- Technical validation: ${
          result.validationPassed ? "PASS" : "FAIL"
        }`,
        `- Latency: ${result.latencyMs} ms`,
        `- Attempts: ${result.attempts}`,
        `- Connections: ${result.connectionCount ?? "N/A"}`,
        `- Input tokens: ${result.tokenUsage?.input ?? "N/A"}`,
        `- Output tokens: ${result.tokenUsage?.output ?? "N/A"}`,
        `- Thinking tokens: ${result.tokenUsage?.thinking ?? "N/A"}`,
        `- Total tokens: ${result.tokenUsage?.total ?? "N/A"}`,
        ""
      );

      if (result.error) {
        lines.push(`Error: ${result.error}`, "");
      }

      if (result.validationErrors.length) {
        lines.push(
          ...result.validationErrors.map(
            (error) => `- ${error}`
          ),
          ""
        );
      }

      lines.push(
        "```json",
        JSON.stringify(result.output, null, 2),
        "```",
        ""
      );
    }

    lines.push(
      "#### Manual assessment",
      "",
      tableHeader,
      tableDivider
    );

    const manualMetrics = [
      "Expected relationship discovered",
      "Valid connections",
      "Invalid connections",
      "Grounding (1–5)",
      "Reasoning (1–5)",
      "Specificity (1–5)",
      "Usefulness (1–5)",
    ];

    for (const metric of manualMetrics) {
      const pending = selectedPrompts.map(
        () => "Pending"
      );

      lines.push(
        `| ${metric} | ${pending.join(" | ")} |`
      );
    }

    lines.push("", "---", "");
  }

  return lines.join("\n");
}

async function main() {
  const args = process.argv.slice(2);

  const promptArgs = args.filter(
    (arg) => arg.startsWith("--prompt=")
  );

  if (promptArgs.length > 1) {
    throw new Error(
      "Use a single --prompt argument, e.g. --prompt=V3,V5"
    );
  }

  const promptArg = promptArgs[0];

  const requestedPromptNames = promptArg
    ? promptArg
        .slice("--prompt=".length)
        .split(",")
        .map((name) => name.trim().toUpperCase())
    : PROMPTS.map((prompt) => prompt.name);

  const knownPromptNames = new Set(
    PROMPTS.map((prompt) => prompt.name)
  );

  for (const name of requestedPromptNames) {
    if (!knownPromptNames.has(name)) {
      throw new Error(`Unknown prompt version: ${name}`);
    }
  }

  const selectedPrompts = PROMPTS.filter(
    (prompt) =>
      requestedPromptNames.includes(prompt.name)
  );

  const requestedIds = args.filter(
    (arg) => !arg.startsWith("--prompt=")
  );

  const knownIds = new Set(
    TEST_CASES.map((test) => test.id)
  );

  for (const id of requestedIds) {
    if (!knownIds.has(id)) {
      throw new Error(`Unknown test case: ${id}`);
    }
  }

  const selectedCases = requestedIds.length
    ? TEST_CASES.filter((test) =>
        requestedIds.includes(test.id)
      )
    : TEST_CASES;

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const resultsDirectory = "evaluations/results";

  await mkdir(resultsDirectory, {
    recursive: true,
  });

  const jsonPath =
    `${resultsDirectory}/connect-${timestamp}.json`;

  const reportPath =
    `${resultsDirectory}/connect-${timestamp}.md`;

  const results: EvaluationResult[] = [];

  async function saveResults() {
    await writeFile(
      jsonPath,
      JSON.stringify(
        {
          timestamp,
          model: MODEL,
          configuration: {
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            temperature: "API default",
            fallback: false,
            requestTimeoutMs: REQUEST_TIMEOUT_MS,
            maxAttempts: MAX_ATTEMPTS,
            retryDelaysMs: RETRY_DELAYS,
            rateLimitRetryDelayMs:
              RATE_LIMIT_RETRY_DELAY_MS,
            evaluationDelayMs: EVALUATION_DELAY_MS,
          },
          prompts: selectedPrompts.map((prompt) => ({
            name: prompt.name,
            version: prompt.version,
            systemPrompt: prompt.systemPrompt,
          })),
          testCases: selectedCases,
          results,
          summary: summarize(
            results,
            selectedPrompts
          ),
        },
        null,
        2
      )
    );

    await writeFile(
      reportPath,
      buildReport(
        results,
        selectedCases,
        selectedPrompts
      )
    );
  }

  const plannedRequests =
    selectedCases.length * selectedPrompts.length;

  console.log("\nCURIO CONNECT EVALUATION");
  console.log(`Model: ${MODEL}`);
  console.log(`Test cases: ${selectedCases.length}`);

  console.log(
    `Prompts: ${selectedPrompts
      .map((prompt) => prompt.name)
      .join(", ")}`
  );

  console.log(
    `Planned API requests: ${plannedRequests}\n`
  );

  for (const testCase of selectedCases) {
    console.log(
      `\n${testCase.id}: ${testCase.category}`
    );

    for (const prompt of selectedPrompts) {
      console.log(`Running ${prompt.name}...`);

      const result = await evaluate(
        testCase,
        prompt
      );

      results.push(result);

      console.log(
        `  ${result.success ? "PASS" : "FAIL"} | ` +
          `${result.connectionCount ?? "N/A"} connections | ` +
          `${result.latencyMs} ms`
      );

      if (result.error) {
        console.log(`  Error: ${result.error}`);
      }

      for (const error of result.validationErrors) {
        console.log(`  Validation: ${error}`);
      }

      await saveResults();

      if (results.length < plannedRequests) {
        await wait(EVALUATION_DELAY_MS);
      }
    }
  }

  console.log("\nAUTOMATED EVALUATION SUMMARY");

  console.table(
    summarize(results, selectedPrompts)
  );

  console.log("\nResults saved:");
  console.log(jsonPath);
  console.log(reportPath);

  console.log(
    "\nManual semantic evaluation is still required."
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
