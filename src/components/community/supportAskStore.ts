import { choiceStore } from "@/components/home/choiceStore";
import { SUPPORT_ASK_KEY, parseSupportAskRecord, type SupportAskRecord } from "@/lib/support";

/** This device's memory of the support ask, kept like the Brain Lab's choices: a store that refuses a write keeps it for the session. */
export const supportAskRecord = choiceStore<SupportAskRecord>(SUPPORT_ASK_KEY, parseSupportAskRecord);
