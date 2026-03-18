import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { Badge } from "@/components/ui/badge"

const ARTICLES: Record<
  string,
  { title: string; summary: string; points: string[] }
> = {
  "create-attractive-profile": {
    title: "How to create an attractive profile",
    summary:
      "A strong profile helps you get better matches. Focus on clarity, honesty, and a friendly tone.",
    points: [
      "Use a clear, recent profile photo with good lighting.",
      "Write a short, positive introduction about your values and goals.",
      "Fill all key fields like education, profession, and location.",
      "Be specific about your interests and lifestyle.",
    ],
  },
  "compelling-bio-tips": {
    title: "Tips for writing a compelling bio",
    summary:
      "A great bio is short, genuine, and highlights what makes you unique.",
    points: [
      "Keep it between 3 and 6 sentences.",
      "Mention your hobbies and what you are looking for in a partner.",
      "Avoid clichés and be authentic.",
      "Use simple, friendly language.",
    ],
  },
  "privacy-settings": {
    title: "Understanding privacy settings",
    summary:
      "Privacy settings help you control who can see your details and contact you.",
    points: [
      "Review your visibility and photo privacy options regularly.",
      "Only share contact details with verified profiles.",
      "Report and block users if needed.",
      "Update your settings if your preferences change.",
    ],
  },
  "verify-your-profile": {
    title: "How to verify your profile",
    summary:
      "Verification builds trust and improves response rates.",
    points: [
      "Complete mobile and email verification.",
      "Upload a clear profile picture.",
      "Fill in all mandatory profile details.",
      "Wait for approval if manual verification is required.",
    ],
  },
  "first-conversation-best-practices": {
    title: "Best practices for first conversations",
    summary:
      "Start with respect, curiosity, and a warm introduction.",
    points: [
      "Mention something specific from their profile.",
      "Keep your first message short and friendly.",
      "Ask open-ended questions.",
      "Respect boundaries and avoid sensitive topics early.",
    ],
  },
  "managing-subscription": {
    title: "Managing your subscription",
    summary:
      "Manage your plan from the Subscription section in My Account.",
    points: [
      "Check your current plan and validity.",
      "Upgrade for premium features anytime.",
      "Cancel from the Subscription section if needed.",
      "Changes apply after your current billing period ends.",
    ],
  },
}

export default async function HelpArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = ARTICLES[slug]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <section className="pt-20 pb-12 px-4 md:px-6 bg-white">
        <div className="container mx-auto max-w-3xl">
          <Badge className="mb-4">Help Article</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {article?.title || "Help Article"}
          </h1>
          <p className="text-gray-600 mt-3">
            {article?.summary || "This help article will be available soon."}
          </p>
        </div>
      </section>

      <section className="pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl">
          {article ? (
            <ul className="space-y-4 text-gray-700 list-none pl-0" role="list">
              {article.points.map((point) => (
                <li key={point} className="flex gap-3 items-start">
                  <span className="flex h-6 shrink-0 items-center" aria-hidden>
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  </span>
                  <span className="text-[15px] sm:text-base leading-6 flex-1 min-w-0">{point}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">
              We are preparing this article. Please check back later.
            </p>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}

export function generateStaticParams(): { slug: string }[] {
  return Object.keys(ARTICLES).map((slug) => ({ slug }))
}
