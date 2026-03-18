import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, MessageCircle, Phone, Mail, FileText, Shield, Heart, Users, Settings, CreditCard, HelpCircle } from 'lucide-react'
import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"

export default function HelpPage() {
  const popularArticles = [
    { title: "How to create an attractive profile", slug: "create-attractive-profile" },
    { title: "Tips for writing a compelling bio", slug: "compelling-bio-tips" },
    { title: "Understanding privacy settings", slug: "privacy-settings" },
    { title: "How to verify your profile", slug: "verify-your-profile" },
    { title: "Best practices for first conversations", slug: "first-conversation-best-practices" },
    { title: "Managing your subscription", slug: "managing-subscription" },
  ]
  const categories = [
    {
      icon: <Users className="w-8 h-8 text-blue-500" />,
      title: "Getting Started",
      description: "Learn how to create your profile and start your journey",
      articles: 12,
      color: "blue",
      slug: "getting-started",
    },
    {
      icon: <Heart className="w-8 h-8 text-rose-500" />,
      title: "Finding Matches",
      description: "Tips for finding and connecting with potential partners",
      articles: 8,
      color: "rose",
      slug: "finding-matches",
    },
    {
      icon: <MessageCircle className="w-8 h-8 text-green-500" />,
      title: "Communication",
      description: "How to message and interact with other members",
      articles: 6,
      color: "green",
      slug: "communication",
    },
    {
      icon: <Shield className="w-8 h-8 text-purple-500" />,
      title: "Safety & Privacy",
      description: "Keep your information secure and stay safe online",
      articles: 10,
      color: "purple",
      slug: "safety-privacy",
    },
    {
      icon: <CreditCard className="w-8 h-8 text-orange-500" />,
      title: "Subscription & Billing",
      description: "Manage your subscription and payment information",
      articles: 7,
      color: "orange",
      slug: "subscription-billing",
    },
    {
      icon: <Settings className="w-8 h-8 text-gray-500" />,
      title: "Account Settings",
      description: "Customize your profile and account preferences",
      articles: 9,
      color: "gray",
      slug: "account-settings",
    },
  ]

  const faqs = [
    {
      question: "How do I create a profile on IndianMatrimony?",
      answer:
        "Creating a profile is simple! Click on 'Register Free' and fill in your basic details. You'll need to verify your email and phone number. Then complete your profile with photos and detailed information about yourself and your preferences.",
    },
    {
      question: "Is my personal information safe and secure?",
      answer:
        "Yes, absolutely! We use industry-standard encryption to protect your data. Your contact details are only shared with verified members, and you have full control over your privacy settings. We never share your information with third parties without your consent.",
    },
    {
      question: "How does the matching algorithm work?",
      answer:
        "Our advanced AI-powered algorithm considers multiple factors including your preferences, lifestyle, education, profession, family background, and compatibility indicators to suggest the most suitable matches for you.",
    },
    {
      question: "Can I block or report inappropriate users?",
      answer:
        "Yes, you can block any user from contacting you and report inappropriate behavior. We take all reports seriously and investigate them promptly. Blocked users cannot view your profile or send you messages.",
    },
    {
      question: "What's the difference between free and premium membership?",
      answer:
        "Free members can create profiles and view limited matches. Premium members get unlimited profile views, can see contact details, send unlimited messages, get priority support, and access advanced search filters.",
    },
    {
      question: "How do I cancel my subscription?",
      answer:
        "You can cancel your subscription anytime from your account settings. Go to 'Subscription' section and click 'Cancel Subscription'. Your premium features will remain active until the current billing period ends.",
    },
  ]

  const contactOptions = [
    {
      icon: <MessageCircle className="w-6 h-6 text-blue-500" />,
      title: "Live Chat",
      description: "Chat with our support team",
      action: "Start Chat",
      available: "Available 24/7",
    },
    {
      icon: <Phone className="w-6 h-6 text-green-500" />,
      title: "Phone Support",
      description: "Call us for immediate assistance",
      action: "+91 1800-123-4567",
      available: "Mon-Sun, 9 AM - 9 PM",
    },
    {
      icon: <Mail className="w-6 h-6 text-purple-500" />,
      title: "Email Support",
      description: "Send us your queries via email",
      action: "support@indianmatrimony.com",
      available: "Response within 24 hours",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-6 bg-gradient-to-r from-blue-500 to-purple-500">
        <div className="container mx-auto max-w-4xl text-center">
          <Badge className="bg-white/20 text-white hover:bg-white/30 mb-4">Help Center</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">How Can We Help You?</h1>
          <p className="text-xl text-blue-100 mb-8">
            Find answers to your questions and get the support you need for your matrimonial journey.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search for help articles, FAQs, or topics..."
              className="pl-12 h-14 text-lg bg-white border-0 shadow-lg"
            />
            <Button className="absolute right-2 top-2 bg-blue-500 hover:bg-blue-600">Search</Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Browse Help Topics</h2>
            <p className="text-xl text-gray-600">Choose a category to find relevant help articles and guides.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link key={category.slug} href={`/help/category/${category.slug}`} className="block">
                <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer group">
                  <CardHeader className="text-center">
                    <div className="mx-auto mb-4 p-3 bg-gray-50 rounded-full w-fit group-hover:bg-blue-50 transition-colors">
                      {category.icon}
                    </div>
                    <CardTitle className="text-xl">{category.title}</CardTitle>
                    <CardDescription className="text-gray-600">{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                      {category.articles} articles
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white px-4 md:px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-gray-600">Quick answers to the most common questions.</p>
          </div>
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-50 rounded-full flex-shrink-0">
                      <HelpCircle className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg text-gray-900">{faq.question}</h3>
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Support Section */}
      <section className="py-20 bg-gray-50 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Still Need Help?</h2>
            <p className="text-xl text-gray-600">Our support team is here to assist you with any questions or concerns.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {contactOptions.map((option, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-8">
                  <div className="mx-auto mb-4 p-3 bg-gray-50 rounded-full w-fit">{option.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{option.title}</h3>
                  <p className="text-gray-600 mb-4">{option.description}</p>
                  <Button className="mb-3 bg-blue-500 hover:bg-blue-600">{option.action}</Button>
                  <p className="text-sm text-gray-500">{option.available}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Articles */}
      <section className="py-20 bg-white px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Popular Help Articles</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularArticles.map((article) => (
              <Link key={article.slug} href={`/help/${article.slug}`} className="block">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-gray-900 shrink-0" />
                    <h3 className="min-w-0 flex-1 font-medium text-gray-900 truncate">{article.title}</h3>
                  </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
