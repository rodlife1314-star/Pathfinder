export const OBJECT_STATES = [
  "RAW", "ACTIVE", "RESTING", "READY", "HOLDING", "EXPIRED", "FAILED", "RECOVERING",
] as const;

export const SERVICE_IMPACTS = [
  "LOW", "MEDIUM", "HIGH", "CRITICAL", "SEVERE",
] as const;

export const FAILURE_CLASSES = [
  "THERMAL", "STRUCTURAL", "TEMPORAL", "SYNCHRONIZATION",
  "CONTAMINATION", "DEGRADATION", "COMPRESSION", "FLOW",
] as const;

export const CONTENT_STATUSES = [
  "SOURCE", "PARTIAL", "DOCTRINE_DRAFT", "RATIFIED", "LOCKED", "LIVE",
] as const;

export const SOURCE_TYPES = [
  "RODZBIBLE_PORTABLE_SPEC",
  "GEMINI_BIBLE",
  "FORMATOS_DESSERT",
  "FORGE_SEED",
] as const;

export const INGESTION_FLAGS = [
  "ALLERGEN_REVIEW_REQUIRED",
  "CONFLICT_REVIEW_REQUIRED",
  "PATCH_CANDIDATE",
] as const;

export type ObjectState = (typeof OBJECT_STATES)[number];
export type ServiceImpact = (typeof SERVICE_IMPACTS)[number];
export type FailureClass = (typeof FAILURE_CLASSES)[number];
export type ContentStatus = (typeof CONTENT_STATUSES)[number];
export type SourceType = (typeof SOURCE_TYPES)[number];
export type IngestionFlag = (typeof INGESTION_FLAGS)[number];
