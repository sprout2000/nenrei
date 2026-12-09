/** localStorage が使えない環境（プライベートモード等）でも落ちないようにする */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 保存できない環境では無視 */
  }
}
