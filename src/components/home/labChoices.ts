"use client";

import { parsePlan, parseTarget, PLAN_KEY, TARGET_KEY, type StoredPlan, type StoredTarget } from "@/lib/lab/choices";
import { ENTRIES_KEY, parseEntries, type StoredEntries } from "@/lib/lab/entries";
import { choiceStore } from "./choiceStore";

export const planChoice = choiceStore<StoredPlan>(PLAN_KEY, parsePlan);
export const targetChoice = choiceStore<StoredTarget>(TARGET_KEY, parseTarget);
export const entriesChoice = choiceStore<StoredEntries>(ENTRIES_KEY, parseEntries);
