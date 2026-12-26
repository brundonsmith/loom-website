/** Facts about Loom the site states, kept in one place (from the app's docs/MEMBERSHIP.md and project.yml). */

export const contact = "contact@loommusic.app";

/** The invitation shown beside the contact address, on the home page and as the guide's feedback topic. */
export const feedbackLine =
  "Feedback is welcome! Request features and definitely report bugs, I’ll be checking my email.";

/** Who is responsible for Loom, as the privacy policy and the structured data name them. */
export const developer = "Brandon Smith";

export interface MembershipPlan {
  /** What the site calls it: monthly, yearly or lifetime. */
  name: string;
  /** What the App Store calls it, as in a person's subscriptions and purchase history. */
  storeName: string;
  price: string;
  term: string;
  /** The yearly's price over twelve, shown beneath it so the saving is plain. */
  perMonth?: string;
}

/**
 * Loom's subscriptions and its one-time purchase, in US dollars (prices vary by country). Loom is free for 30 days
 * from the Apple Account's first download; after that, one of these keeps the library open to changes.
 */
export const membershipPlans: readonly MembershipPlan[] = [
  { name: "Monthly", storeName: "Loom Monthly", price: "$2.99", term: "a month" },
  { name: "Yearly", storeName: "Loom Yearly", price: "$29.99", term: "a year", perMonth: "$2.50 a month" },
  { name: "Lifetime", storeName: "Loom Lifetime", price: "$49.99", term: "once" },
];

/** How long Loom is free, from the Apple Account's first download. */
export const trialDays = 30;
