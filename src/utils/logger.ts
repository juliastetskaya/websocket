export function logError(context: string, error: any): void {
  console.error(`[ERROR] Context: ${context}`);
  console.error(`[ERROR] Details:`, error);
}

export function logInfo(message: string): void {
  console.log(`[INFO] ${message}`);
}
