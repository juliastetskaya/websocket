export function logError(context: string, error: any): void {
  console.error(`[ERROR] Context: ${context}`);
  console.error(`[ERROR] Details:`, error);
}

export function logInfo(message: string): void {
  console.log(`[INFO] ${message}`);
}

export function logCommand(type: string, data: any): void {
  console.log(`[COMMAND] Type: ${type}`);
  console.log(`[COMMAND] Data:`, JSON.stringify(data, null, 2));
}

export function logResult(type: string, result: any): void {
  console.log(`[RESULT] Type: ${type}`);
  console.log(`[RESULT] Data:`, JSON.stringify(result, null, 2));
}
