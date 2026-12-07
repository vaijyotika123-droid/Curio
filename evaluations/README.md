# Curio Connect — AI Evaluation Framework

## 1. Product Context

Curio helps curious independent learners collect learning
resources, discover meaningful conceptual relationships,
and develop a deeper understanding of what they consume.

Core product journey: Collect → Connect → Understand.

## 2. Problem Statement

Initial user testing revealed that Curio could miss
meaningful conceptual relationships between resources.

The objective was to improve the Connect feature's ability
to discover intellectually useful relationships beyond
obvious topics and shared keywords.

The original missed connection could not be reproduced
because the exact source inputs were unavailable.

## 3. Evaluation Objectives

- Discover explicit and implicit conceptual relationships.
- Identify connections between secondary ideas.
- Discover cross-disciplinary relationships.
- Synthesize insights across multiple resources.
- Provide intellectually useful explanations.
- Ground explanations in supporting source passages.
- Avoid superficial or unsupported connections.
- Abstain when meaningful relationships cannot be established.
- Maintain acceptable latency and token consumption.

## 4. Evaluation Methodology

A reusable evaluation framework was developed using
17 synthetic test cases.

### Regression Suite: T01–T12

12 cases covering:

- Conceptual relationships
- Cross-disciplinary discovery
- Secondary ideas
- Shared mechanisms
- Complementary perspectives
- Correlation versus causation
- Unrelated resources and appropriate abstention

### Challenge Suite: T13–T17

5 more challenging cases covering:

- Non-obvious conceptual discovery
- Multi-resource synthesis
- Cross-disciplinary structural analogies
- Feedback loops
- Relevant relationships amid unrelated resources

### Evaluation Dimensions

Automated evaluation:

- Valid JSON output
- Schema compliance
- Valid relationship types
- Resource accounting
- Passage reference validity
- Evidence coverage
- Response latency
- Token consumption

Manual qualitative evaluation:

- Conceptual discovery
- Intellectual depth
- Reasoning quality
- Evidence relevance
- Multi-resource synthesis
- Unsupported claims
- Connection usefulness

Technical validity does not establish semantic correctness.

## 5. Prompt Iterations

### V3 — Production Baseline

Strengths:
- Concise and relatively token-efficient.
- Often produced intellectually engaging explanations.

Limitations:
- Missed some non-obvious conceptual relationships.
- Inconsistent multi-resource synthesis.

### V4 — Conceptual Discovery

Introduced broader conceptual exploration, structured
discovery stages and illustrative examples.

Strengths:
- Discovered additional cross-disciplinary relationships
  in some challenging cases.

Limitations:
- Higher token consumption.
- Discovery improvements were not consistently repeatable.

### V5 — Integrated Synthesis

Introduced a dedicated multi-resource integration stage
and stronger reasoning and evidence requirements.

Strengths:
- Demonstrated multi-resource synthesis in some cases.
- Lower token consumption than V4 in the initial
  challenge evaluation.

Limitations:
- Inconsistent discovery and integration.
- Some explanations lacked intellectual depth.

### V6 — Intellectual Discovery

Combined broader conceptual exploration, intellectual
depth, multi-resource synthesis, evidence requirements
and explicit reasoning safeguards.

Strengths:
- Preserved expected regression-suite relationships.
- Correctly abstained on both unrelated regression cases.
- Demonstrated promising conceptual breadth and synthesis.

Limitations:
- Higher token consumption.
- Inconsistent multi-resource integration.
- Occasional overgeneralization and incomplete grounding.

## 6. Evaluation Results

Primary evaluation model: gemini-3.5-flash-lite

### Challenge Suite — Initial Run Per Version

| Metric | V3 | V4 | V5 | V6 |
|---|---:|---:|---:|---:|
| Technically valid cases | 5/5 | 5/5 | 5/5 | 5/5 |
| Connections generated | 8 | 10 | 8 | 9 |
| Average latency (ms) | 2230 | 2369 | 3293 | 2803 |
| Average input tokens | 1771 | 3062 | 2560 | 3555 |
| Average output tokens | 501 | 553 | 563 | 617 |
| Average total tokens | 2272 | 3615 | 3123 | 4173 |

Latency includes retry delays where applicable.

More generated connections do not necessarily indicate
higher connection quality.

### V6 Regression Results

- Technical validity: 12/12
- Expected core relationships identified: 10/10
- Appropriate abstention: 2/2
- Connections generated: 10
- Average latency: 2311 ms
- Average total tokens: 3430

### V6 Combined Results

- Technical validity: 17/17
- Total connections generated: 19
- Average latency: approximately 2.46 seconds
- No retries across the two final V6 runs

These results describe the evaluated synthetic dataset,
not general production accuracy.

## 7. Product Decision

Decision: Deploy V6 as the next alpha release.

Rationale:

- Preserved core regression-suite behavior.
- Demonstrated promising conceptual discovery.
- Supported the product's intellectual discovery objective.
- Maintained compatibility with the existing backend.
- Delivered acceptable observed latency for the prototype.

Trade-off:

V6 consumed approximately 84% more tokens than V3
on the initial challenge suite.

The increased token consumption was accepted for the
alpha release while prioritizing connection quality.

V6 was not conclusively superior across every dimension.

## 8. Production Integration

Deployment date: December 7, 2026

Prompt version:
resource-connections-v6-intellectual-discovery

- Exact evaluated system prompt transferred to production.
- Evaluated user-prompt builder integrated.
- Local prompt equivalence checks passed.
- Existing model configuration preserved.
- Existing response schema preserved.
- Evidence validation preserved.
- Prompt-version-aware caching preserved.
- Supabase Edge Function successfully deployed.
- Live application smoke test reported successful.

No database migration or frontend changes were required.

## 9. Evaluation Limitations

- Small synthetic evaluation dataset.
- Prompt iterations were informed by evaluation cases.
- No independent held-out validation dataset.
- Manual qualitative assessment was not blinded.
- LLM output variability affects repeatability.
- Automated validation does not verify semantic correctness.
- Original user-reported missed connection was not reproduced.
- Real-world improvements in user outcomes remain unverified.

## 10. Future Improvements

- Compare stronger LLMs using a fixed prompt and dataset.
- Improve multi-resource synthesis.
- Improve reasoning precision and evidence completeness.
- Build a held-out evaluation dataset.
- Evaluate longer, more complex learning resources.
- Collect real-world user feedback.
- Monitor quality, latency and inference cost.

## 11. Repository Structure

    evaluations/
      README.md
      connect-prompts.ts
      connect-test-cases.ts
      evaluate-connect.ts
      results/

JSON reports preserve structured evaluation data.
Markdown reports support human-readable qualitative review.

## 12. Running Evaluations

Requires Node.js with TypeScript support and a valid
GEMINI_API_KEY environment variable.

Run the complete V6 evaluation:

    node evaluations/evaluate-connect.ts --prompt=V6

Run selected challenge cases:

    node evaluations/evaluate-connect.ts --prompt=V6 T14 T15 T16

Compare prompt versions:

    node evaluations/evaluate-connect.ts --prompt=V3,V4,V5,V6

Evaluation reports are saved in evaluations/results/.

API credentials must never be committed to the repository.
