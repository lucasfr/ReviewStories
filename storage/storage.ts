import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Review } from '../types/review';

const KEY = '@rs:reviews';

export async function loadReviews(): Promise<Review[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Review[]) : [];
  } catch {
    return [];
  }
}

/** Throws if the write fails (for example when browser storage is full). */
export async function saveReviews(reviews: Review[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(reviews));
}
