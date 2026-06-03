declare module "@neondatabase/serverless" {
  export type NeonQueryFunction = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;
  export function neon(connectionString: string): NeonQueryFunction;
}
