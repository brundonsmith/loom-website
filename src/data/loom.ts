/** Facts about Loom the site states, kept in one place (from the app's docs/PLUS.md and project.yml). */

export const contact = "contact@loommusic.app";

/** The invitation shown beside the contact address, on the home page and as the guide's feedback topic. */
export const feedbackLine =
  "Feedback is welcome! Request features and definitely report bugs, I’ll be checking my email.";

/** Who is responsible for Loom, as the privacy policy and the structured data name them. */
export const developer = "Brandon Smith";

export interface PlusPlan {
  name: string;
  price: string;
  term: string;
}

/** Loom Plus, in US dollars (prices vary by country). */
export const plusPlans: readonly PlusPlan[] = [
  { name: "Monthly", price: "$2.99", term: "a month" },
  { name: "Yearly", price: "$14.99", term: "a year" },
  { name: "Loom Plus Lifetime Purchase", price: "$39.99", term: "once" },
];
