"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Star, Heart, Calendar, MapPin, Quote } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { useAuth } from "@/app/Context/AuthContext"

export default function SuccessStoriesPage() {
  const { user } = useAuth()
  const stories = [
    {
      id: 1,
      coupleName: "Ravi & Meera Agarwal",
      location: "Mumbai, Maharashtra",
      marriageDate: "December 2023",
      image: "/happy-couple-1.png",
      story:
        "We both were looking for someone who shared our values and dreams. When I saw Meera's profile on IndianMatrimony, I knew she was special. Her smile and the way she described her aspirations resonated with me. After months of conversations, we realized we were perfect for each other. Our families met, and everything fell into place beautifully. Today, we're happily married and grateful to IndianMatrimony for bringing us together.",
      testimonial:
        "IndianMatrimony's matching algorithm was incredible. We found each other despite being in different cities!",
      rating: 5,
      tags: ["Love Marriage", "Inter-city", "Professional Match"],
    },
    {
      id: 2,
      coupleName: "Amit & Priya Sharma",
      location: "Delhi, NCR",
      marriageDate: "March 2023",
      image: "/happy-couple-2.png",
      story:
        "Our story began when my mother created my profile on IndianMatrimony. I was skeptical at first, but when I saw Priya's profile, something clicked. We started talking and discovered we had so much in common - our love for travel, similar career goals, and family values. What started as formal conversations turned into deep friendship and eventually love. Our wedding was a beautiful celebration of two families coming together.",
      testimonial:
        "The verification process gave us confidence. We knew we were talking to genuine people with serious intentions.",
      rating: 5,
      tags: ["Family Arranged", "Same City", "Traditional Wedding"],
    },
    {
      id: 3,
      coupleName: "Suresh & Kavya Reddy",
      location: "Hyderabad, Telangana",
      marriageDate: "August 2022",
      image: "/happy-couple-3.png",
      story:
        "After a few unsuccessful attempts at finding the right partner, I had almost given up. Then my friend suggested IndianMatrimony. Kavya's profile caught my attention - she was educated, independent, and had a great sense of humor. Our first conversation lasted 3 hours! We connected on every level. Two years later, we're blessed with a beautiful daughter and couldn't be happier.",
      testimonial:
        "We're now a family of three! Our daughter is the perfect blend of both of us. Thank you IndianMatrimony!",
      rating: 5,
      tags: ["Second Chance", "Love at First Chat", "New Parents"],
    },
    {
      id: 4,
      coupleName: "Rajesh & Anjali Patel",
      location: "Ahmedabad, Gujarat",
      marriageDate: "January 2024",
      image: "/happy-couple-4.png",
      story:
        "Being from traditional Gujarati families, we wanted someone who understood our culture and values. IndianMatrimony helped us find exactly that in each other. Our families were involved from the beginning, and everything progressed smoothly. We had a grand Gujarati wedding with all the traditional ceremonies. We're now planning our first anniversary celebration!",
      testimonial: "Perfect platform for traditional families. The community-based matching really works!",
      rating: 5,
      tags: ["Traditional Match", "Community Based", "Grand Wedding"],
    },
    {
      id: 5,
      coupleName: "Vikram & Deepika Singh",
      location: "Bangalore, Karnataka",
      marriageDate: "June 2023",
      image: "/happy-couple-5.png",
      story:
        "As working professionals in the IT industry, we barely had time for social life. IndianMatrimony was a blessing. We found each other's profiles interesting and started chatting during our lunch breaks. Our conversations flowed naturally, and we discovered we worked just 2 km apart! We met for coffee, and the rest is history. Our wedding was a perfect blend of North and South Indian traditions.",
      testimonial: "From colleagues in the same industry to life partners - IndianMatrimony made it possible!",
      rating: 5,
      tags: ["IT Professionals", "Same Industry", "Fusion Wedding"],
    },
    {
      id: 6,
      coupleName: "Arjun & Nisha Nair",
      location: "Kochi, Kerala",
      marriageDate: "November 2023",
      image: "/happy-couple-6.png",
      story:
        "Long-distance relationships are challenging, but when you find the right person, everything works out. I was in Kochi, and Nisha was in Dubai. We connected through IndianMatrimony and spent months getting to know each other through video calls. Our families met, and we had a beautiful Kerala wedding. Nisha has now moved to Kochi, and we're building our dream life together.",
      testimonial:
        "Distance was no barrier when we found true love. IndianMatrimony connected hearts across continents!",
      rating: 5,
      tags: ["Long Distance", "International", "Kerala Wedding"],
    },
  ]

  const stats = [
    { number: "1,00,000+", label: "Success Stories" },
    { number: "2,500+", label: "Marriages per Month" },
    { number: "98%", label: "Success Rate" },
    { number: "15+", label: "Years of Trust" },
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-6 bg-gradient-to-b from-rose-50 to-white">
        <div className="container mx-auto max-w-6xl text-center">
          <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-200 mb-4">Success Stories</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Real Love Stories, Real Happiness</h1>
          <p className="text-xl text-gray-600 leading-relaxed mb-12 max-w-3xl mx-auto">
            Discover inspiring stories from couples who found their perfect match through IndianMatrimony. These are
            real people with real love stories that began on our platform.
          </p>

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

      {/* Stories Section */}
      <section className="py-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="space-y-16">
            {stories.map((story, index) => (
              <Card key={story.id} className="overflow-hidden shadow-xl border-0">
                <div className={`grid lg:grid-cols-2 gap-8 ${index % 2 === 1 ? "lg:grid-flow-col-dense" : ""}`}>
                  {/* Image */}
                  <div className={`relative ${index % 2 === 1 ? "lg:col-start-2" : ""}`}>
                    <Image
                      src={story.image || "/placeholder.svg"}
                      alt={story.coupleName}
                      width={600}
                      height={400}
                      className="w-full h-full object-cover min-h-[400px]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 text-white">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">Married {story.marriageDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{story.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <CardContent
                    className={`p-8 flex flex-col justify-center ${index % 2 === 1 ? "lg:col-start-1" : ""}`}
                  >
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{story.coupleName}</h2>
                        <div className="flex items-center gap-2 mb-4">
                          {[...Array(story.rating)].map((_, i) => (
                            <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {story.tags.map((tag, tagIndex) => (
                          <Badge key={tagIndex} variant="secondary" className="bg-rose-100 text-rose-700">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="space-y-4">
                        <Quote className="w-8 h-8 text-rose-200" />
                        <p className="text-gray-700 leading-relaxed text-lg italic">"{story.testimonial}"</p>
                      </div>

                      <p className="text-gray-600 leading-relaxed">{story.story}</p>

                      <div className="flex items-center gap-4 pt-4">
                        <Heart className="w-6 h-6 text-rose-500" />
                        <span className="text-sm text-gray-600">
                          Another beautiful love story made possible by IndianMatrimony
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-20 bg-gradient-to-r from-rose-500 to-pink-500">
          <div className="container mx-auto max-w-4xl px-4 md:px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Write Your Own Love Story?</h2>
            <p className="text-xl text-rose-100 mb-8 max-w-2xl mx-auto">
              Join thousands of couples who found their perfect match through IndianMatrimony. Your love story could be
              next!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-white text-rose-500 hover:bg-gray-100 px-8 py-3">
                <Link href="/register">Start Your Journey</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-rose-500 px-8 py-3 bg-transparent"
              >
                <Link href="/matches">Browse Matches</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}
