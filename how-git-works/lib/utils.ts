import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function generateSha(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const positiveHash = Math.abs(hash);
  return positiveHash.toString(16).padStart(7, '0').slice(0, 7);
}

export function generateFullSha(content: string): string {
  const shortSha = generateSha(content);
  const padding = content.split('').reduce((acc, char, i) => {
    return acc + char.charCodeAt(0).toString(16);
  }, '');
  return (shortSha + padding).slice(0, 40).padEnd(40, '0');
}

export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function truncateSha(sha: string, length: number = 7): string {
  return sha.slice(0, length);
}

export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
