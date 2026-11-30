export type HomeFaq = { id: string; question: string; answer: string };
export const HOME_FAQS_KEY = "site_edit:home:faqs";

// Preserve the existing homepage copy until an administrator saves edits.
export const DEFAULT_HOME_FAQS: HomeFaq[] = [
  {
    id: "home-faq-1",
    question: "What is an International Driving Permit (IDP)?",
    answer:
      "An International Driving Permit (IDP) is a legal supplementary document that translates your domestic driver's license into 12 of the most widely spoken international languages. It is established by United Nations conventions to help overcome language barriers with foreign police officers, rental car agents, and traffic authorities.",
  },
  {
    id: "home-faq-2",
    question: "Do I need an IDP to rent a car abroad?",
    answer:
      "Yes, in the vast majority of foreign destinations, an IDP is a mandatory legal requirement specified by local laws and car rental company policies. Even in countries where police do not actively check, rental counters (such as Hertz, SIXT, and Avis) will refuse to hand over keys without a valid IDP accompanying your domestic license.",
  },
  {
    id: "home-faq-3",
    question: "How quickly will I receive my IDP?",
    answer:
      "Our digital processing is extremely fast. Once you submit your online application, it is reviewed and approved by our documentation specialists within 2 hours. A high-resolution, secure PDF copy is sent immediately to your email. Physical NFC Smart Kits are printed, packaged, and dispatched via express courier within 24 hours.",
  },
  {
    id: "home-faq-4",
    question: "Which countries require a physical IDP?",
    answer:
      "While most countries accept digital copies for routine checks, certain high-traffic destinations — such as the United Arab Emirates (Dubai), Thailand, Spain, and Bali (Indonesia) — strictly mandate a physical printed multilingual booklet at the rental counter. We highly recommend our NFC Smart Kit to ensure universal coverage.",
  },
  {
    id: "home-faq-5",
    question: "What documents do I need to apply for an IDP?",
    answer:
      "Applying online is simple and requires only three things: 1) A clear photo of the front and back of your valid domestic driver's license, 2) A passport-style headshot photo (which can be taken with your smartphone against a plain wall), and 3) A digital scan of your signature.",
  },
];

export function validateHomeFaqs(value: unknown): HomeFaq[] {
  if (!Array.isArray(value) || value.length > 100)
    throw new Error("Save up to 100 homepage FAQs.");
  const ids = new Set<string>();
  return value.map((item: unknown) => {
    if (!item || typeof item !== "object")
      throw new Error("Each FAQ needs a question and answer.");
    const row = item as Record<string, unknown>;
    if (
      typeof row.id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(row.id) ||
      ids.has(row.id)
    )
      throw new Error("FAQ identifiers must be unique.");
    if (
      typeof row.question !== "string" ||
      !row.question.trim() ||
      row.question.length > 500 ||
      typeof row.answer !== "string" ||
      !row.answer.trim() ||
      row.answer.length > 10000
    )
      throw new Error(
        "Enter a question and answer for each FAQ (up to 500 and 10,000 characters).",
      );
    ids.add(row.id);
    return {
      id: row.id,
      question: row.question.trim(),
      answer: row.answer.trim(),
    };
  });
}

export function readHomeFaqs(raw: string | undefined): HomeFaq[] {
  if (raw !== undefined) {
    try {
      return validateHomeFaqs(JSON.parse(raw));
    } catch {
      /* Keep the existing homepage available if a stored value is malformed. */
    }
  }
  return DEFAULT_HOME_FAQS.map((faq) => ({ ...faq }));
}
