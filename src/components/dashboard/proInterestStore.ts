import { choiceStore } from "@/components/home/choiceStore";
import { PRO_INTEREST_STORAGE_KEY, parseProInterestNoted } from "@/lib/proInterest";

/** Whether this device has already pressed "I'd want this". Safari may clear it after a week idle, which only lets that player press once more. */
export const proInterestNoted = choiceStore<true>(PRO_INTEREST_STORAGE_KEY, parseProInterestNoted);
