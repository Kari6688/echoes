import { get, set } from "idb-keyval";
import type { Fragment, Reflection } from "./types";

const FRAGMENTS_KEY = "echo:fragments";
const REFLECTIONS_KEY = "echo:reflections";

export async function loadFragments(): Promise<Fragment[]> {
  return (await get<Fragment[]>(FRAGMENTS_KEY)) ?? [];
}

export async function saveFragments(fragments: Fragment[]): Promise<void> {
  await set(FRAGMENTS_KEY, fragments);
}

export async function loadReflections(): Promise<Reflection[]> {
  return (await get<Reflection[]>(REFLECTIONS_KEY)) ?? [];
}

export async function saveReflections(reflections: Reflection[]): Promise<void> {
  await set(REFLECTIONS_KEY, reflections);
}
