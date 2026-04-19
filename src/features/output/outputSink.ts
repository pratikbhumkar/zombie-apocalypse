export interface OutputSink {
  readonly kind: 'console' | 'file' | 'string';
  write(output: string): void | Promise<void>;
}
