# Curio

**From scattered curiosity to connected understanding.**

Curio is an AI-powered knowledge discovery and interactive learning platform designed to help curious individuals move beyond passive information consumption towards deeper understanding, active learning and conceptual discovery.

[Live Product](https://curio-blond-chi.vercel.app/login) · [Full Product Case Study](https://periwinkle-pajama-444.notion.site/Explore-the-full-case-study-43033cf6aad880468fd4c4d316d72866)

> The current MVP is a desktop-first, limited-access deployment.

**Role:** Product Owner & Builder  
**Project:** Independent 0-to-1 Product  
**Status:** Deployed MVP · Early User Validation  
**Development Duration:** Approximately 2–3 weeks

---

## Project Highlights

| Metric | Outcome |
|---|---|
| Implemented product capabilities | 13 |
| External user testers | 3 |
| Connect technical evaluation | 17/17 tests passed |
| MVP infrastructure expenditure | ₹0 |

## The Problem

Curious individuals consume information across multiple digital platforms, but collecting information does not necessarily translate into understanding.

Curio addresses three core challenges:

- **Fragmented knowledge:** Information scattered across platforms and tools.
- **Passive consumption:** Limited opportunities to actively engage with what we learn.
- **Disconnected understanding:** Difficulty identifying meaningful relationships between ideas.

## Core Product Capabilities

| Capability | Description |
|---|---|
| **Collect** | Save articles and manually entered content in a centralized personal knowledge library. |
| **Understand** | Explore AI-generated overviews, detailed explanations and conceptual takeaways. |
| **Test** | Challenge understanding through resource-based quizzes with answer explanations. |
| **Connect** | Discover meaningful conceptual relationships across 2–5 resources with supporting source evidence. |

## Product Experience

### Collect — Build a Personal Knowledge Library

![Curio Resource Library](./docs/images/curio-collect.png)

### Understand — Explore Ideas in Depth

![Curio Resource Analysis](./docs/images/curio-understand.png)

### Test — Challenge Your Understanding

![Curio Interactive Quiz](./docs/images/curio-test.png)

### Connect — Discover Relationships Between Ideas

![Curio Conceptual Discovery](./docs/images/curio-connect.png)


## Product Philosophy

Curio is designed around three principles:

- Organization supports learning rather than becoming the end goal.
- AI facilitates intellectual exploration rather than replacing human thinking.
- Meaningful discovery and active engagement take priority over information accumulation.

## Technical Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Supabase Edge Functions |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| AI Processing | Google Gemini |
| Content Extraction | Jina Reader API |
| Deployment | Vercel |
| Version Control | GitHub |

## System Architecture

Curio uses a modular architecture that separates resource collection, content extraction, AI processing, data persistence and user interactions.

![Curio System Architecture](./docs/images/curio-architecture.png)

Key implementation decisions include:

- Server-side AI processing.
- Resource ownership validation and row-level security.
- Duplicate resource prevention.
- Resource persistence before AI processing.
- Structured AI response validation.
- Passage-based evidence validation for Connect.
- Version-aware caching for Connect outputs.

## AI Design & Experimentation

The Connect feature is designed to identify logically defensible, source-grounded and intellectually meaningful relationships between ideas.

Rather than forcing connections, the system allows zero results when no meaningful relationship can be established.

### Prompt Evaluation

User feedback identifying missed conceptual relationships informed a comparative evaluation of four prompt versions.

| Metric | V3 | V4 | V5 | V6 |
|---|---|---|---|---|
| Regression tests passed | 11/12 | 11/12 | — | 12/12 |
| Challenge tests passed | 5/5 | 5/5 | 5/5 | 5/5 |
| Average challenge latency | 2.23s | 2.37s | 3.29s | 2.80s |
| Average challenge tokens | 2,272 | 3,615 | 3,123 | 4,173 |

V6 was selected based on complete technical validation and improved conceptual coverage in representative examples, accepting higher token consumption.

Technical validation does not establish semantic correctness. Broader qualitative evaluation remains necessary.

A complete V5 regression result was not available.

[Explore AI evaluation artifacts](./evaluations)

## Early User Validation

External validation involved three participants through guided product interaction, independent exploration and a structured feedback questionnaire.

Key findings:

- **3/3** reported discovering previously unnoticed conceptual relationships.
- **3/3** reported learning-related benefits from quizzes.
- **2/3** identified Connect as the most valuable individual feature.
- **2/3** understood Curio's purpose only after exploring the product.

User feedback directly informed subsequent AI prompt refinement and identified opportunities to improve extraction reliability, discovery quality and first-time product clarity.

These findings represent directional early evidence rather than established product-market fit.

## Key Product Decisions

| Decision | Rationale | Trade-off |
|---|---|---|
| Article-first MVP | Validate core product value | Limited format support |
| Save before processing | Preserve user information | Incomplete states require handling |
| Manual topic management | Establish core organization workflows | Additional user effort |
| Persistent AI outputs | Support revisitation | Output lifecycle management |
| Dedicated learning experiences | Encourage structured engagement | Less open-ended flexibility |
| Limited-access deployment | Enable early validation | Limited research reach |

## Repository Structure

    Curio/
    ├── src/           # Frontend application
    ├── supabase/      # Backend and database implementation
    ├── evaluations/   # AI experimentation and evaluation artifacts
    ├── docs/images/   # Product screenshots and architecture
    ├── public/        # Public assets
    └── README.md      # Project documentation

## Current Limitations

- Article extraction reliability varies across websites.
- AI-generated discoveries may miss meaningful relationships.
- Multi-resource synthesis and structural reasoning require improvement.
- External validation is limited to three participants.
- Product analytics and longitudinal learning measurement are not yet established.
- The MVP is desktop-first and intended for limited-access testing.

## Product Roadmap

### Now — Strengthen the Core

- Improve connection intelligence and reasoning depth.
- Improve resource extraction reliability.
- Reduce collection friction.
- Improve first-time product clarity.
- Expand user testing and implement product measurement.

### Next — Deepen Engagement

- Advanced thematic exploration.
- Additional quiz formats.
- User-led connection challenges.
- Visual explanations.

### Later — Expand the Vision

- Interactive learning games.
- Scenario-based learning.
- Knowledge application experiences.
- Multi-format resource support.

---
## Product Documentation

The complete product case study and supporting documentation cover the end-to-end product development lifecycle:

- Product strategy and problem discovery
- MVP Product Requirements Document
- Information Architecture & User Flows
- MVP Prioritization & Product Decisions
- AI Prompt Experimentation & Evaluation
- User Testing & Iterations
- Technical Architecture & AI System Design

[Explore the Full Product Case Study](https://periwinkle-pajama-444.notion.site/Explore-the-full-case-study-43033cf6aad880468fd4c4d316d72866)


## Product Vision

Curio aims to evolve into an intellectual playground where curiosity becomes the starting point for meaningful learning, exploration and discovery.

The goal is not simply to help people collect more information, but to help them think more deeply about what they already know.
