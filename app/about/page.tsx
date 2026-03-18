import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Users, Award, Globe, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"

export default function AboutPage() {
  const stats = [
    { number: "2M+", label: "Active Members" },
    { number: "50K+", label: "Success Stories" },
    { number: "15+", label: "Years Experience" },
    { number: "100+", label: "Countries" },
  ]

  const values = [
    {
      icon: <Heart className="h-8 w-8 text-rose-500" />,
      title: "Love & Commitment",
      description: "We believe in the power of love and are committed to helping people find their perfect match.",
    },
    {
      icon: <Users className="h-8 w-8 text-blue-500" />,
      title: "Community First",
      description: "Building a strong, supportive community where everyone feels welcome and valued.",
    },
    {
      icon: <Award className="h-8 w-8 text-yellow-500" />,
      title: "Excellence",
      description: "Striving for excellence in everything we do, from technology to customer service.",
    },
    {
      icon: <Globe className="h-8 w-8 text-green-500" />,
      title: "Global Reach",
      description: "Connecting hearts across borders and cultures, making love truly universal.",
    },
  ]

  const team = [
    {
      name: "Rajesh Kumar",
      role: "CEO & Founder",
      image: "/indian-ceo.png",
      description: "15+ years in matrimonial industry",
    },
    {
      name: "Priya Sharma",
      role: "CTO",
      image: "/indian-woman-tech-leader.png",
      description: "Expert in AI and matching algorithms",
    },
    {
      name: "Amit Patel",
      role: "Head of Operations",
      image: "/indian-man-operations.png",
      description: "Ensuring smooth platform operations",
    },
    {
      name: "Sneha Gupta",
      role: "Head of Customer Success",
      image: "/indian-woman-customer-service.png",
      description: "Dedicated to member satisfaction",
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-6 bg-gradient-to-b from-rose-50 to-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-200 mb-4">About Us</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Connecting Hearts,
              <span className="text-rose-500"> Creating Families</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              For over 15 years, we've been India's most trusted matrimonial platform, helping millions of people find
              their perfect life partner through our innovative technology and personalized approach.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-rose-500 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">Our Story</Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                A Journey That Started With a Simple Belief
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Founded in 2009, our platform began with a simple belief: everyone deserves to find love and happiness.
                What started as a small initiative has grown into India's leading matrimonial service, trusted by
                millions of families.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                We've witnessed countless love stories unfold, families come together, and dreams come true. Our
                commitment to innovation, security, and personalized service has made us the preferred choice for modern
                Indian families.
              </p>
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full bg-rose-100 border-2 border-white flex items-center justify-center"
                    >
                      <Star className="w-4 h-4 text-rose-500 fill-current" />
                    </div>
                  ))}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">4.8/5 Rating</div>
                  <div className="text-sm text-gray-600">From 50,000+ reviews</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <Image
                src="/indian-wedding-celebration.png"
                alt="Our Story"
                width={600}
                height={500}
                className="rounded-2xl shadow-xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-lg">
                <div className="text-2xl font-bold text-rose-500">50,000+</div>
                <div className="text-sm text-gray-600">Happy Marriages</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="text-center mb-16">
            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 mb-4">Our Values</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What We Stand For</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our core values guide everything we do and shape the experience we create for our members.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow border-0 shadow-md">
                <CardHeader>
                  <div className="mx-auto mb-4 p-3 bg-white rounded-full w-fit shadow-sm">{value.icon}</div>
                  <CardTitle className="text-xl">{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">{value.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="text-center mb-16">
            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 mb-4">Our Team</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Meet the People Behind the Magic</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our dedicated team of experts works tirelessly to create the best matrimonial experience for you.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <Image
                    src={member.image || "/placeholder.svg"}
                    alt={member.name}
                    width={150}
                    height={150}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                  />
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">{member.name}</h3>
                  <p className="text-rose-500 font-medium mb-2">{member.role}</p>
                  <p className="text-sm text-gray-600">{member.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-gradient-to-r from-rose-500 to-pink-500">
        <div className="container mx-auto max-w-4xl px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Our Mission</h2>
          <p className="text-xl text-rose-100 mb-8 leading-relaxed">
            To create a world where finding your perfect life partner is simple, safe, and joyful. We're committed to
            using technology and human insight to bring together compatible souls and create lasting relationships.
          </p>
          <Button asChild size="lg" className="bg-white text-rose-500 hover:bg-gray-100 px-8 py-3">
            <Link href="/register">Join Our Mission</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  )
}
