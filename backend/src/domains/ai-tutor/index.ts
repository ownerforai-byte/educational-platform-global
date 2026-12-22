/**
 * AI Tutor & Adaptive Learning — RAG orchestration, context ingestion,
 * provider fallback chain, prompt management, quiz attempts.
 */
export { default as aiRouter, quizHistoryRouter } from "../../api/ai/index.js";
export { AIService, createAIService } from "../../ai/service.js";
export * as quizAttempts from "../../api/ai/quiz-attempt.service.js";
export * as vectorRetrieval from "../../ai/vector-retrieval.js";
