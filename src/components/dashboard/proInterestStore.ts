import { choiceStore } from "@/components/home/choiceStore";
import { PRO_INTEREST_STORAGE_KEY, parseProInterestNoted } from "@/lib/proInterest";

/** Whether this device has joined the Pro email list. Safari may clear it after a week idle, which only offers that player the form once more. */
export const proInterestNoted = choiceStore<true>(PRO_INTEREST_STORAGE_KEY, parseProInterestNoted);
