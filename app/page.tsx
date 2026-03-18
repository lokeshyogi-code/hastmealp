"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Heart,
  Users,
  Shield,
  Star,
  CheckCircle,
  MapPin,
  Briefcase,
  GraduationCap,
  Quote,
  ArrowRight,
  Crown,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { useAuth } from "@/app/Context/AuthContext"
import { useToast } from "@/hooks/use-toast"


export default function HomePage() {
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()
  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isPaidMember, setIsPaidMember] = useState<boolean | null>(null)

  // Resolve paid status for View Profile button (same as matches page)
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      setIsPaidMember(null)
      return
    }
    let isPaid = false
    const userData = localStorage.getItem("user")
    if (userData) {
      try {
        const userObj = JSON.parse(userData)
        const pkgId = userObj?.package_id ?? userObj?.package?.package_id
        if (pkgId != null && pkgId !== 1) isPaid = true
        if (Number(userObj?.membership) === 2) isPaid = true
      } catch {
        //
      }
    }
    if (isPaid) {
      setIsPaidMember(true)
      return
    }
    fetch("/api/proxy/member/subscription", {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    })
      .then((r) => r.json())
      .then((subJson: any) => {
        if (!subJson?.result || !subJson?.data) {
          setIsPaidMember(false)
          return
        }
        const d = subJson.data
        const pkgId = d.package_id != null ? Number(d.package_id) : null
        const pkgName = (d.package_name ?? "").toString().toLowerCase().trim()
        const validityDays = d.validity_days_remaining != null ? Number(d.validity_days_remaining) : null
        const isPaidByName = ["pre", "gold", "silver", "premium", "paid"].some((s) => pkgName.includes(s))
        const isFreePlanName = !pkgName || ["free", "default"].some((s) => pkgName === s || pkgName.includes(s))
        if (pkgId !== 1 || isPaidByName || (validityDays != null && validityDays > 0) || !isFreePlanName) {
          setIsPaidMember(true)
        } else {
          setIsPaidMember(false)
        }
      })
      .catch(() => setIsPaidMember(false))
  }, [user])

  // Fetch matches from API
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem("token")
        
        // If user is logged in, use home-with-login API
        // If user is NOT logged in, use home API
        const apiUrl = token && user
          ? "/api/proxy/member/home-with-login"
          : "/api/proxy/home"
        
        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        })

        // 401 = Unauthorized (token expired or invalid) — treat as guest, try public API
        if (response.status === 401) {
          if (token) {
            localStorage.removeItem("token")
            localStorage.removeItem("user")
          }
          const guestRes = await fetch("/api/proxy/home", {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          })
          if (guestRes.ok) {
            const guestData = await guestRes.json()
            let newMembers: any[] = []
            if (guestData?.result && guestData?.data && Array.isArray(guestData.data.new_members)) {
              newMembers = guestData.data.new_members
            } else if (guestData?.data && Array.isArray(guestData.data.new_members)) {
              newMembers = guestData.data.new_members
            }
            setMatches(newMembers)
          } else {
            setMatches([])
          }
          setLoading(false)
          return
        }

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`)
        }

        const data = await response.json()
        
        // Handle different API response structures
        if (token && user) {
          // Logged in: home-with-login API
          if (data && data.data && Array.isArray(data.data)) {
            setMatches(data.data)
          } else if (data?.data && typeof data.data === "object" && !Array.isArray(data.data)) {
            const list = data.data?.data ?? data.data?.profiles ?? []
            setMatches(Array.isArray(list) ? list : [])
          } else {
            setMatches([])
          }
        } else {
          // Not logged in: home API - use new_members and limit to first 6
          let newMembers: any[] = []
          if (data && data.result && data.data && Array.isArray(data.data.new_members)) {
            newMembers = data.data.new_members
          } else if (data && data.data && Array.isArray(data.data.new_members)) {
            newMembers = data.data.new_members
          }
          // Show all matches for non-logged-in users
          setMatches(newMembers)
        }
      } catch (err: any) {
        console.error("Error fetching matches:", err)
        setMatches([])
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [user])

  // Display helpers (same as matches page)
  const getDisplayName = (p: any) => p?.name ?? p?.full_name ?? p?.member_name ?? "—"
  const getDisplayCode = (p: any) => p?.code ?? p?.member_code ?? p?.profile_id ?? "—"
  const getDisplayCountry = (p: any) => {
    const raw = p?.country ?? p?.country_name ?? p?.country_text
    if (typeof raw === "string" && raw.trim()) return raw.trim()
    if (raw && typeof raw === "object" && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
    return "—"
  }
  const getDisplayHeight = (p: any) => {
    const raw = p?.height ?? p?.height_text ?? p?.height_name
    if (raw == null) return "—"
    if (typeof raw === "string") return raw.trim()
    if (raw && typeof raw === "object" && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
    return "—"
  }
  const getDisplayReligion = (p: any) => {
    const raw = p?.religion ?? p?.religion_name ?? p?.religion_text
    if (raw == null || raw === "") return "—"
    if (typeof raw === "string") return raw.trim()
    if (raw && typeof raw === "object" && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
    return "—"
  }
  const getDisplayMaritalStatus = (p: any) => {
    const raw = p?.marital_status ?? p?.maritial_status ?? p?.marital_status_text
    if (raw == null || raw === "") return "—"
    if (typeof raw === "string") return raw.trim()
    if (raw && typeof raw === "object" && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
    return "—"
  }

  // Handle View Profile — paid: open profile; free: redirect to subscription (same as matches)
  const handleViewProfile = async (userId: number | string) => {
    if (!userId) {
      toast({ title: "Error", description: "Invalid profile ID", variant: "destructive" })
      return
    }
    const token = localStorage.getItem("token")
    if (!token || !user) {
      toast({ title: "Login Required", description: "Please login to view profile", variant: "destructive" })
      sessionStorage.setItem("redirectAfterLogin", `/profile?id=${userId}`)
      router.push("/login")
      return
    }
    let isPaid = false
    const userData = localStorage.getItem("user")
    if (userData) {
      try {
        const userObj = JSON.parse(userData)
        if ((userObj?.package_id ?? userObj?.package?.package_id) != null && (userObj?.package_id ?? userObj?.package?.package_id) !== 1) isPaid = true
        if (Number(userObj?.membership) === 2) isPaid = true
      } catch {
        //
      }
    }
    if (!isPaid) {
      try {
        const subRes = await fetch("/api/proxy/member/subscription", {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        })
        const raw = await subRes.text()
        let subJson: any = {}
        if (raw?.trim()) try { subJson = JSON.parse(raw) } catch { /* */ }
        if (subRes.ok && subJson?.result && subJson?.data) {
          const d = subJson.data
          const pkgId = d.package_id != null ? Number(d.package_id) : null
          const pkgName = (d.package_name ?? "").toString().toLowerCase().trim()
          const validityDays = d.validity_days_remaining != null ? Number(d.validity_days_remaining) : null
          const isPaidByName = ["pre", "gold", "silver", "premium", "paid"].some((s) => pkgName.includes(s))
          const isFreePlanName = !pkgName || ["free", "default"].some((s) => pkgName === s || pkgName.includes(s))
          if (pkgId !== 1 || isPaidByName || (validityDays != null && validityDays > 0) || !isFreePlanName) isPaid = true
        }
      } catch {
        //
      }
    }
    if (!isPaid) {
      toast({
        title: "Premium Required",
        description: "Buy a paid plan to view full profiles. Upgrade now to connect with matches.",
        variant: "destructive",
      })
      sessionStorage.setItem("redirectAfterSubscription", `/profile?id=${userId}`)
      router.push("/subscription")
      return
    }
    const validUserId = String(userId).trim()
    if (validUserId) router.push(`/profile?id=${validUserId}`)
    else toast({ title: "Error", description: "Invalid profile ID", variant: "destructive" })
  }

  // Handle Send Interest — call API (same as profile/matches)
  const handleSendInterest = async (userId: number | string) => {
    if (!userId) {
      toast({ title: "Error", description: "Invalid profile ID", variant: "destructive" })
      return
    }
    const token = localStorage.getItem("token")
    if (!token || !user) {
      toast({ title: "Login Required", description: "Please login to send interest", variant: "destructive" })
      sessionStorage.setItem("redirectAfterLogin", "/")
      router.push("/login")
      return
    }
    const uid = Number(userId)
    if (!Number.isFinite(uid)) return
    try {
      const response = await fetch("/api/proxy/member/express-interest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: uid,
          member_id: uid,
          to_user_id: uid,
          to_member_id: uid,
          interested_in_id: uid,
        }),
      })
      const data: any = await response.json().catch(() => ({}))
      const ok = response.ok && (data.result === true || data.result === "true" || data.success === true || data.status === true || data.status === "success")
      if (ok) {
        toast({ title: "Success", description: "Interest sent successfully" })
      } else {
        toast({
          title: "Error",
          description: data.message || data.error || data.msg || "Failed to send interest",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Something went wrong.", variant: "destructive" })
    }
  }
  const features = [
    {
      icon: <Heart className="h-8 w-8 text-rose-500" />,
      title: "Perfect Matches",
      description:
        "Advanced AI-powered matching algorithm to find your ideal life partner based on deep compatibility.",
    },
    {
      icon: <Shield className="h-8 w-8 text-green-500" />,
      title: "100% Verified Profiles",
      description: "Every profile is manually verified with government ID and phone verification for your safety.",
    },
    {
      icon: <Users className="h-8 w-8 text-blue-500" />,
      title: "5M+ Active Members",
      description: "Join India's largest matrimonial community with members from all communities and professions.",
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-500" />,
      title: "1 Lakh+ Success Stories",
      description: "Over 100,000 successful marriages and countless happy families created through our platform.",
    },
  ]

  const testimonials = [
    {
      name: "Ravi & Meera Agarwal",
      location: "Mumbai",
      image: "/happy-couple-1.png",
      story:
        "We found each other through IndianMatrimony and got married in 2023. The platform's matching algorithm was spot-on!",
      rating: 5,
    },
    {
      name: "Amit & Priya Sharma",
      location: "Delhi",
      image: "/happy-couple-2.png",
      story:
        "After 6 months of searching, we found our perfect match. Thank you IndianMatrimony for bringing us together!",
      rating: 5,
    },
    {
      name: "Suresh & Kavya Reddy",
      location: "Hyderabad",
      image: "/happy-couple-3.png",
      story:
        "The verification process gave us confidence. We're happily married for 2 years now with a beautiful daughter!",
      rating: 5,
    },
  ]

  

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-200 to-white">

      <Navbar />

      {/* Hero Section - Improved Responsive */}
      <section className="pt-20 pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Text Content */}
            <div className="space-y-8 order-2 lg:order-1">
              <div className="space-y-6">
                <Badge className="bg-rose-100 text-rose-7000 hover:bg-rose-200 text-sm px-4 py-2">
                  #1 Indian Matrimony Platform
                </Badge>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Find Your
                  <span className="text-orange-500"> Perfect </span>
                  Life Partner
                </h1>
                <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl">
                  Join 5 million+ Indians finding love and happiness. Create your profile today and start your journey
                  to find your soulmate with India's most trusted matrimony platform.
                </p>
              </div>
              {!user && (
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    asChild 
                    size="lg" 
                    className="bg-[#800000] hover:bg-[#660000] text-white px-8 py-4 text-lg"
                  >
                    <Link href="/register">Register Free</Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-[##800000] text-[#800000] hover:bg-[#800000]/10 px-8 py-4 text-lg bg-transparent"
                  >
                    <Link href="/matches">Browse Matches</Link>
                  </Button>
                </div>
              )}
              <div className="grid grid-cols-3 gap-4 pt-6">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-gray-900">5M+</div>
                  <div className="text-sm text-gray-600">Active Members</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-gray-900">1L+</div>
                  <div className="text-sm text-gray-600">Success Stories</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-gray-900">15+</div>
                  <div className="text-sm text-gray-600">Years Trusted</div>
                </div>
              </div>
            </div>

            {/* Image Content - Responsive */}
            <div className="relative order-1 lg:order-2">
              <div className="relative z-10 max-w-md mx-auto lg:max-w-none">
                <Image
                  src="/happy-indian-wedding-couple.png"
                  alt="Happy Indian Wedding Couple"
                  width={600}
                  height={700}
                  className="rounded-2xl shadow-2xl w-full h-auto"
                  priority
                />
              </div>
              <div className="absolute -top-4 -right-4 w-full h-full bg-gradient-to-br from-rose-200 to-pink-200 rounded-2xl -z-10 hidden lg:block"></div>

              {/* Floating Stats Cards */}
              <div className="absolute -left-4 top-1/4 bg-white p-4 rounded-xl shadow-lg hidden lg:block">
                <div className="text-2xl font-bold text-rose-500">98%</div>
                <div className="text-xs text-gray-600">Success Rate</div>
              </div>
              <div className="absolute -right-4 bottom-1/4 bg-white p-4 rounded-xl shadow-lg hidden lg:block">
                <div className="text-2xl font-bold text-green-500">24/7</div>
                <div className="text-xs text-gray-600">Support</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Enhanced */}
      <section className="py-20 bg-white">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-16">
            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 mb-4">Why Choose IndianMatrimony</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              India's Most Trusted Matrimony Platform
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide the most advanced and secure platform with cutting-edge features to help you find your perfect
              match safely and efficiently.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="text-center hover:shadow-xl transition-all duration-300 border-0 shadow-lg group"
              >
                <CardHeader>
                  <div className="mx-auto mb-4 p-4 bg-gray-50 rounded-full w-fit group-hover:bg-rose-50 transition-colors">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600 leading-relaxed">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Matches Section - Enhanced */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-16">
            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 mb-4">Featured Profiles</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Meet Your Potential Life Partners</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover verified profiles of potential life partners from diverse backgrounds, professions, and
              communities across India.
            </p>
          </div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading matches...</p>
            </div>
          ) : matches.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No matches available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
              {matches.map((match) => {
                const profileId = match.user_id ?? match.id ?? match.member_id
                return (
                  <Card key={String(profileId)} className="overflow-hidden bg-white shadow-md hover:shadow-xl transition-all duration-200 flex flex-col min-h-[420px] border border-gray-200/80 rounded-xl">
                    <div className="relative w-full aspect-[4/3] min-h-[160px] max-h-[220px] bg-gray-100 flex-shrink-0 rounded-t-xl overflow-hidden">
                      <Image
                        src={match.photo || "/placeholder-user.jpg"}
                        alt={getDisplayName(match)}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                      <div className="absolute top-2 right-2 flex items-center gap-1.5">
                        <Badge className="bg-green-500 text-white text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </Badge>
                        {match.membership === 2 ? (
                          <Badge className="bg-amber-500 text-white flex items-center gap-1 text-xs shadow">
                            <Crown className="w-3 h-3" /> Premium
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-500/90 text-white text-xs">Free</Badge>
                        )}
                      </div>
                    </div>
                    <CardContent className="p-4 sm:p-5 flex flex-col flex-1 min-h-0">
                      <div className="flex items-start justify-between gap-2 mb-3 flex-shrink-0">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-base sm:text-lg text-gray-900 truncate">{getDisplayName(match)}</h3>
                          <p className="text-gray-500 text-xs sm:text-sm mt-0.5">ID: {getDisplayCode(match)}</p>
                        </div>
                      </div>
                      <div className="text-gray-700 space-y-2 text-sm flex-shrink-0">
                        <p className="flex justify-between"><span className="text-gray-500">Age</span> <span className="font-medium">{match.age ?? "—"}</span></p>
                        <p className="flex justify-between"><span className="text-gray-500">Religion</span> <span className="font-medium truncate max-w-[50%] text-right">{getDisplayReligion(match)}</span></p>
                        <p className="flex justify-between"><span className="text-gray-500">Marital</span> <span className="font-medium truncate max-w-[50%] text-right">{getDisplayMaritalStatus(match)}</span></p>
                        <p className="flex justify-between"><span className="text-gray-500">Country</span> <span className="font-medium truncate max-w-[50%] text-right">{getDisplayCountry(match)}</span></p>
                        <p className="flex justify-between"><span className="text-gray-500">Height</span> <span className="font-medium">{getDisplayHeight(match)}</span></p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-2 flex-shrink-0">
                        <Button
                          className={isPaidMember === false ? "bg-amber-500 hover:bg-amber-600 text-white text-sm h-10 flex-1" : "bg-rose-500 hover:bg-rose-600 text-white text-sm h-10 flex-1"}
                          onClick={() => handleViewProfile(profileId)}
                        >
                          {isPaidMember === false ? "Buy plan to view" : "View Profile"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleSendInterest(profileId)}
                          className="text-sm h-10 flex-1 border-rose-300 text-rose-600 hover:bg-rose-50"
                        >
                          <Heart className="w-4 h-4 mr-2" />
                          Send Interest
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
          <div className="text-center mt-12">
                <Button 
                  size="lg" 
                  className="bg-[#800000] hover:bg-[#A52A2A] text-white px-8 py-4"
                  onClick={() => {
                    const token = localStorage.getItem("token")
                    if (!token || !user) {
                      toast({
                        title: "Login Required",
                        description: "Please login to view all matches",
                        variant: "destructive",
                      })
                      sessionStorage.setItem("redirectAfterLogin", "/matches")
                      router.push("/login")
                    } else {
                      router.push("/matches")
                    }
                  }}
                >
                    View All Matches
                    <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
          </div>
        </div>
      </section>

      {/* Success Stories Section - New */}
      <section className="py-20 bg-white">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-16">
            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 mb-4">Success Stories</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Real Love Stories, Real Happiness</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Read inspiring stories from couples who found their perfect match through IndianMatrimony and are now
              living their happily ever after.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <Image
                      src={testimonial.image || "/placeholder.svg"}
                      alt={testimonial.name}
                      width={60}
                      height={60}
                      className="rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.location}</p>
                    </div>
                  </div>
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-8 h-8 text-rose-200 mb-2" />
                  <p className="text-gray-700 leading-relaxed italic">"{testimonial.story}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-purple-500 text-purple-500 hover:bg-purple-50 bg-transparent px-8 py-4"
            >
              <Link href="/success-stories">
                Read More Stories
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section - Enhanced - Only show when user is NOT logged in */}
      {!user && (
     <section className="py-20 bg-gradient-to-r from-[#8B1C24] via-[#C53B24] to-[#F28C1A] relative overflow-hidden">
  <div className="absolute inset-0 bg-black/10"></div>
  <div className="container mx-auto max-w-5xl px-4 md:px-6 text-center relative z-10">
    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
      Ready to Find Your Life Partner?
    </h2>
    <p className="text-xl text-orange-100 mb-8 max-w-3xl mx-auto leading-relaxed">
      Join over 5 million Indians who trust HastMelap to find their perfect match. 
      Create your profile today and start your journey to find true love and happiness.
    </p>
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <Button
        asChild
        size="lg"
        className="bg-white text-[#8B1C24] hover:bg-gray-100 px-8 py-4 text-lg font-semibold"
      >
        <Link href="/register">Create Free Profile</Link>
      </Button>
      <Button
        asChild
        size="lg"
        variant="outline"
        className="border-white text-white hover:bg-white hover:text-[#8B1C24] px-8 py-4 text-lg bg-transparent"
      >
        <Link href="/login">Sign In</Link>
      </Button>
    </div>
    <div className="mt-8 text-orange-100">
      <p className="text-sm">✓ Free Registration ✓ Verified Profiles ✓ 100% Privacy Protected</p>
    </div>
  </div>
</section>
      )}


      <Footer />
    </div>
  )
}
