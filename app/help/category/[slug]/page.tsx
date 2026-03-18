import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"
import Link from "next/link"

const CATEGORY_ARTICLES: Record<
  string,
  { title: string; description: string; articles: { title: string; slug: string }[] }
> = {
  "getting-started": {
    title: "Getting Started",
    description: "Learn how to create your profile and start your journey.",
    articles: [
      { title: "How to create an attractive profile", slug: "create-attractive-profile" },
      { title: "Tips for writing a compelling bio", slug: "compelling-bio-tips" },
      { title: "How to verify your profile", slug: "verify-your-profile" },
    ],
  },
  "finding-matches": {
    title: "Finding Matches",
    description: "Tips for finding and connecting with potential partners.",
    articles: [
      { title: "Best practices for first conversations", slug: "first-conversation-best-practices" },
      { title: "Understanding privacy settings", slug: "privacy-settings" },
    ],
  },
  "communication": {
    title: "Communication",
    description: "How to message and interact with other members.",
    articles: [
      { title: "Best practices for first conversations", slug: "first-conversation-best-practices" },
    ],
  },
  "safety-privacy": {
    title: "Safety & Privacy",
    description: "Keep your information secure and stay safe online.",
    articles: [
      { title: "Understanding privacy settings", slug: "privacy-settings" },
    ],
  },
  "subscription-billing": {
    title: "Subscription & Billing",
    description: "Manage your subscription and payment information.",
    articles: [
      { title: "Managing your subscription", slug: "managing-subscription" },
    ],
  },
  "account-settings": {
    title: "Account Settings",
    description: "Customize your profile and account preferences.",
    articles: [
      { title: "How to verify your profile", slug: "verify-your-profile" },
    ],
  },
}

export default async function HelpCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = CATEGORY_ARTICLES[slug]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <section className="pt-20 pb-10 px-4 md:px-6 bg-white">
        <div className="container mx-auto max-w-4xl">
          <Badge className="mb-3">Help Category</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {category?.title || "Help Category"}
          </h1>
          <p className="text-gray-600 mt-2">
            {category?.description || "This category will be available soon."}
          </p>
        </div>
      </section>

      <section className="pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-4xl">
          {category ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {category.articles.map((article) => (
                <Link key={article.slug} href={`/help/${article.slug}`} className="block">
                  <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-gray-900 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">{article.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-gray-600">
                      Read the full guide
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">We are preparing this category. Please check back later.</p>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}

export function generateStaticParams(): { slug: string }[] {
  return Object.keys(CATEGORY_ARTICLES).map((slug) => ({ slug }))
}
