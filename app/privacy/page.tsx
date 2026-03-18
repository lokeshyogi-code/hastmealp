import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Lock, Eye, UserCheck, Database, Globe } from "lucide-react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"

export default function PrivacyPage() {
  const sections = [
    {
      icon: <Database className="h-6 w-6 text-blue-500" />,
      title: "Information We Collect",
      content: [
        "Personal information you provide when creating your profile (name, age, contact details, photos)",
        "Profile preferences and partner requirements",
        "Communication data when you interact with other members",
        "Usage data and analytics to improve our services",
        "Device information and IP addresses for security purposes",
      ],
    },
    {
      icon: <Shield className="h-6 w-6 text-green-500" />,
      title: "How We Use Your Information",
      content: [
        "To create and maintain your matrimonial profile",
        "To provide personalized match recommendations",
        "To facilitate communication between members",
        "To verify profiles and ensure platform security",
        "To send important updates and notifications",
        "To improve our services and user experience",
      ],
    },
    {
      icon: <Lock className="h-6 w-6 text-purple-500" />,
      title: "Data Security",
      content: [
        "End-to-end encryption for all sensitive communications",
        "Secure servers with industry-standard SSL certificates",
        "Regular security audits and vulnerability assessments",
        "Multi-factor authentication options for enhanced security",
        "Strict access controls for our internal team",
        "Compliance with international data protection standards",
      ],
    },
    {
      icon: <Eye className="h-6 w-6 text-orange-500" />,
      title: "Information Sharing",
      content: [
        "We never sell your personal information to third parties",
        "Profile information is only visible to verified members",
        "You control who can view your contact details",
        "Anonymous analytics may be shared with trusted partners",
        "Legal compliance may require information disclosure",
        "Service providers may access data for operational purposes",
      ],
    },
    {
      icon: <UserCheck className="h-6 w-6 text-rose-500" />,
      title: "Your Rights",
      content: [
        "Access and download your personal data at any time",
        "Update or correct your profile information",
        "Delete your account and associated data",
        "Control privacy settings and visibility preferences",
        "Opt-out of marketing communications",
        "Request data portability to another service",
      ],
    },
    {
      icon: <Globe className="h-6 w-6 text-teal-500" />,
      title: "International Transfers",
      content: [
        "Data may be processed in countries where we operate",
        "Adequate protection measures are in place for all transfers",
        "Compliance with GDPR and other international regulations",
        "Regular review of data processing agreements",
        "Notification of any significant changes to data handling",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto max-w-4xl text-center">
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 mb-4">Privacy Policy</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Your Privacy Matters to Us</h1>
          <p className="text-xl text-gray-600 leading-relaxed mb-8">
            We are committed to protecting your personal information and being transparent about how we collect, use,
            and share your data. This policy explains our privacy practices in detail.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <p className="text-blue-800 font-medium">Last updated: January 15, 2024</p>
            <p className="text-blue-700 text-sm mt-2">
              We may update this policy from time to time. We'll notify you of any significant changes.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Sections */}
      <section className="py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid gap-8">
            {sections.map((section, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-gray-50 rounded-lg">{section.icon}</div>
                    <CardTitle className="text-xl text-gray-900">{section.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {section.content.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-rose-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-gray-700 leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto max-w-4xl px-4 md:px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Questions About Your Privacy?</h2>
          <p className="text-lg text-gray-600 mb-8">
            If you have any questions about this privacy policy or how we handle your data, please don't hesitate to
            contact us.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-rose-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Data Protection Officer</h3>
                <p className="text-gray-600 text-sm">privacy@matrimonyhub.com</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserCheck className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Customer Support</h3>
                <p className="text-gray-600 text-sm">support@matrimonyhub.com</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Legal Team</h3>
                <p className="text-gray-600 text-sm">legal@matrimonyhub.com</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
