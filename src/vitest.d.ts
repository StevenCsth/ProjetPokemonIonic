import "vitest";
import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

// Rend les matchers de jest-dom (toBeInTheDocument, ...) disponibles sur `expect` de vitest.
declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-empty-object-type
  interface Assertion<T = any> extends TestingLibraryMatchers<unknown, T> {}
}
