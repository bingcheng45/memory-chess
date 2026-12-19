import { z } from "zod";

/** The longest an email address can be. */
export const PRO_WAITLIST_EMAIL_MAX_LENGTH = 254;

/** What a signup is called in the contact sheet's type column, beside the contact form's own types. */
export const PRO_WAITLIST_TYPE = "pro_waitlist";

/** A field people never see. A script that fills every input fills it too. */
export const PRO_WAITLIST_HONEYPOT = "website";

export type WaitlistSignup = { readonly kind: "signup"; readonly email: string } | { readonly kind: "bot" } | { readonly kind: "invalid" };

const signupSchema = z.object({
  email: z.string().trim().max(PRO_WAITLIST_EMAIL_MAX_LENGTH).email(),
  [PRO_WAITLIST_HONEYPOT]: z.string().optional(),
});

/** The one check the form and the server share, so the form refuses exactly what the server would. */
export function parseWaitlistSignup(body: unknown): WaitlistSignup {
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) return { kind: "invalid" };
  if (parsed.data[PRO_WAITLIST_HONEYPOT]) return { kind: "bot" };
  return { kind: "signup", email: parsed.data.email };
}
