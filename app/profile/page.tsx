"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Heart, 
  MapPin, 
  Calendar, 
  GraduationCap, 
  Briefcase, 
  User, 
  Phone, 
  Mail,
  ArrowLeft,
  Crown,
  Star,
  Users,
  Home,
  Cake,
  BookOpen
} from "lucide-react"

function InfoRow({ label, value, className = "" }: { label: string; value: React.ReactNode; className?: string }) {
  if (value == null || value === "" || value === "N/A") return null
  return (
    <div className={`flex justify-between items-start gap-4 py-2.5 border-b border-gray-100 last:border-0 ${className}`}>
      <span className="text-sm text-gray-500 shrink-0">{label}</span>
      <span className="font-medium text-gray-900 text-right">{value}</span>
    </div>
  )
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon?: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          {Icon && <Icon className="w-5 h-5 text-rose-500" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  )
}

function ProfilePageContent() {
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const router = useRouter()
  const profileId = searchParams.get("id")
  
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isShortlisted, setIsShortlisted] = useState(false)
  const [shortlistLoading, setShortlistLoading] = useState(false)
  const [interestSent, setInterestSent] = useState(false)
  const [interestLoading, setInterestLoading] = useState(false)

  useEffect(() => {
    if (!profileId) {
      setError("Profile ID is missing. Please select a valid profile.")
      setLoading(false)
      toast({
        title: "Error",
        description: "Profile ID is missing",
        variant: "destructive",
      })
      return
    }

    // Validate profileId is a number
    if (isNaN(Number(profileId))) {
      setError("Invalid profile ID format")
      setLoading(false)
      toast({
        title: "Error",
        description: "Invalid profile ID",
        variant: "destructive",
      })
      return
    }

    const fetchProfile = async () => {
      try {
        setLoading(true)
        setError("")
        
        const token = localStorage.getItem("token")
        
        // If no token, redirect to login
        if (!token) {
          toast({
            title: "Login Required",
            description: "Please login to view profile",
            variant: "destructive",
          })
          sessionStorage.setItem("redirectAfterLogin", `/profile?id=${profileId}`)
          router.push("/login")
          return
        }
        
        // Premium check: only redirect to plan page when we are certain the user is on the free plan.
        // If we're not sure (API error, or any paid indicator), open the profile (don't redirect).
        let shouldRedirectToPlan = false
        const userData = localStorage.getItem("user")
        const knownPremiumFromStorage =
          userData &&
          (() => {
            try {
              const user = JSON.parse(userData)
              const pkgId = user?.package_id ?? user?.package?.package_id
              if (pkgId != null && pkgId !== 1) return true
              if (Number(user?.membership) === 2) return true
            } catch {
              //
            }
            return false
          })()

        if (knownPremiumFromStorage) {
          // Already premium from localStorage — open profile, no redirect
        } else {
          try {
            const subRes = await fetch("/api/proxy/member/subscription", {
              headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
            })
            const raw = await subRes.text()
            let subJson: any = {}
            if (raw?.trim()) {
              try {
                subJson = JSON.parse(raw)
              } catch {
                // invalid JSON → don't redirect
              }
            }
            if (subRes.ok && subJson?.result && subJson?.data) {
              const d = subJson.data
              const pkgId = d.package_id != null ? Number(d.package_id) : null
              const pkgName = (d.package_name ?? "").toString().toLowerCase().trim()
              const validityDays = d.validity_days_remaining != null ? Number(d.validity_days_remaining) : null
              const isPaidByName = ["pre", "gold", "silver", "premium", "paid"].some((s) => pkgName.includes(s))
              const isFreePlanName = !pkgName || ["free", "default"].some((s) => pkgName === s || pkgName.includes(s))
              // Redirect only when clearly free: package 1, free name, no validity, not paid name
              if (pkgId === 1 && isFreePlanName && (validityDays == null || validityDays <= 0) && !isPaidByName) {
                shouldRedirectToPlan = true
              }
            }
            // On API error or non-200: do not redirect (allow view so premium users aren't blocked)
          } catch {
            // do not redirect
          }
        }

        if (shouldRedirectToPlan) {
          toast({
            title: "Premium Required",
            description: "Please upgrade to a premium plan to view full profiles",
            variant: "destructive",
          })
          sessionStorage.setItem("redirectAfterSubscription", `/profile?id=${profileId}`)
          router.push("/subscription")
          return
        }

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 30000)

        const response = await fetch(
          `/api/proxy/member/public-profile/${profileId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        )

        clearTimeout(timeoutId)

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error("Unauthorized. Please login to view this profile.")
          } else if (response.status === 404) {
            throw new Error("Profile not found")
          } else {
            throw new Error(`HTTP error! Status: ${response.status}`)
          }
        }

        const data = await response.json()
        const payload = data.result && data.data ? data.data : data
        if (payload && (payload.basic_info || payload.intoduction)) {
          setProfile(payload)
        } else if (data.message) {
          throw new Error(data.message)
        } else {
          throw new Error("Profile not found or invalid response")
        }
      } catch (err: any) {
        console.error("Error fetching profile:", err)
        const isTimeout = err?.name === "AbortError" || /timeout|exceeded/i.test(err?.message ?? "")
        const errorMessage = isTimeout
          ? "Request took too long. Please check your connection and try again."
          : (err?.message || "Failed to load profile. Please try again.")
        setError(errorMessage)
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [profileId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-4">
              <p className="text-red-600 text-lg font-semibold mb-2">Error Loading Profile</p>
              <p className="text-red-500 text-sm">{error || "Profile not found"}</p>
            </div>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => router.push("/matches")} className="bg-rose-500 hover:bg-rose-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Matches
              </Button>
              <Button onClick={() => router.push("/")} variant="outline">
                Go to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const basicInfo = profile.basic_info || {}
  const contactDetails = profile.contact_details || {}
  const presentAddress = profile.present_address || {}
  const permanentAddress = profile.permanent_address || {}
  const education = profile.education || []
  const career = profile.career || []
  const physicalAttributes = profile.physical_attributes || {}
  const hobbiesInterest = profile.hobbies_interest || {}
  const spiritualBackgrounds = profile.spiritual_backgrounds || {}
  const astrologies = profile.astrologies || {}
  const attitudeBehavior = profile.attitude_behavior || {}
  const lifestyles = profile.lifestyles || {}
  const familiesInformation = profile.families_information || {}
  const partnerExpectation = profile.partner_expectation || {}
  const photoGallery = profile.photo_gallery || []
  const introduction = profile.intoduction?.introduction || ""
  const displayHeight = basicInfo.height || (physicalAttributes.height != null ? `${physicalAttributes.height} ft` : null)
  const displayWeight = basicInfo.weight || (physicalAttributes.weight != null ? `${physicalAttributes.weight} kg` : null)

  const mainPhoto = basicInfo.photo || "/placeholder-user.jpg"
  const profileMatch = profile.profile_match || 0
  const viewContactCheck = profile.view_contact_check || false

  // Handle Add/Remove from Shortlist
  const handleShortlist = async () => {
    if (!profileId) return

    try {
      setShortlistLoading(true)
      const token = localStorage.getItem("token")
      
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to add to shortlist",
          variant: "destructive",
        })
        return
      }

      const url = isShortlisted 
        ? "/api/proxy/member/remove-from-shortlist"
        : "/api/proxy/member/add-to-shortlist"

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: profileId,
        }),
      })

      const data = await response.json()

      if (data.result || data.status) {
        setIsShortlisted(!isShortlisted)
        toast({
          title: "Success",
          description: isShortlisted ? "Removed from shortlist" : "Added to shortlist",
        })
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to update shortlist",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Shortlist error:", err)
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setShortlistLoading(false)
    }
  }

  // Send Interest
  const handleSendInterest = async () => {
    if (!profileId) return
    const userId = Number(profileId)
    if (!Number.isFinite(userId)) return

    try {
      setInterestLoading(true)
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to send interest",
          variant: "destructive",
        })
        return
      }

      const payload = {
        user_id: userId,
        member_id: userId,
        to_user_id: userId,
        to_member_id: userId,
        interested_in_id: userId,
      }

      const response = await fetch("/api/proxy/member/express-interest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      let data: any = {}
      try {
        data = await response.json()
      } catch {
        // empty or non-JSON response
      }

      const ok = response.ok && (data.result === true || data.result === "true" || data.success === true || data.status === true || data.status === "success")
      if (ok) {
        setInterestSent(true)
        toast({
          title: "Success",
          description: "Interest sent successfully",
        })
      } else {
        toast({
          title: "Error",
          description: data.message || data.error || data.msg || "Failed to send interest",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Send interest error:", err)
      toast({
        title: "Error",
        description: err?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setInterestLoading(false)
    }
  }

  const fullName = `${basicInfo.firs_name || basicInfo.first_name || ""} ${basicInfo.last_name || ""}`.trim() || "Profile"

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Back + Hero */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <Link href="/matches" className="inline-flex items-center gap-2 text-gray-600 hover:text-rose-600 text-sm font-medium mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Matches
          </Link>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden bg-gray-100 shrink-0 shadow-md">
              <Image
                src={mainPhoto}
                alt={fullName}
                fill
                className="object-cover"
                priority
                sizes="160px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{fullName}</h1>
              <p className="text-sm text-gray-500 mt-1">ID: {basicInfo.code || "—"} {profileMatch ? `• ${profileMatch}% Match` : ""}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-gray-600">
                {basicInfo.age && <span>{basicInfo.age} yrs</span>}
                {displayHeight && <span>{displayHeight}</span>}
                {displayWeight && <span>{displayWeight}</span>}
                {(presentAddress.city || presentAddress.country) && (
                  <span>{[presentAddress.city, presentAddress.country].filter(Boolean).join(", ")}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-3 mt-5">
                <Button
                  size="sm"
                  className="bg-rose-500 hover:bg-rose-600 text-white"
                  onClick={handleSendInterest}
                  disabled={interestLoading || interestSent}
                >
                  <Heart className={`w-4 h-4 mr-2 ${interestSent ? "fill-current" : ""}`} />
                  {interestLoading ? "Sending..." : interestSent ? "Interest Sent" : "Send Interest"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleShortlist}
                  disabled={shortlistLoading}
                  className="border-gray-300"
                >
                  <Star className={`w-4 h-4 mr-2 ${isShortlisted ? "fill-amber-400 text-amber-500" : ""}`} />
                  {shortlistLoading ? "..." : isShortlisted ? "Shortlisted" : "Shortlist"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* About Me */}
            {introduction && (
              <SectionCard title="About Me" icon={User}>
                <p className="text-gray-700 leading-relaxed">{introduction}</p>
              </SectionCard>
            )}

            {/* Basic Details - single card with all key info */}
            <SectionCard title="Basic Details" icon={User}>
              <div className="space-y-0">
                <InfoRow label="Age" value={basicInfo.age ? `${basicInfo.age} years` : null} />
                <InfoRow label="Date of Birth" value={basicInfo.date_of_birth} />
                <InfoRow label="Gender" value={basicInfo.gender} />
                <InfoRow label="Marital Status" value={basicInfo.marital_status || basicInfo.maritial_status} />
                <InfoRow label="Religion" value={basicInfo.religion} />
                <InfoRow label="Caste" value={basicInfo.caste} />
                <InfoRow label="Sub Caste" value={basicInfo.sub_caste} />
                <InfoRow label="Gotra" value={basicInfo.gotra} />
                <InfoRow label="Nadi" value={basicInfo.nadi} />
                <InfoRow label="Profile For" value={basicInfo.onbehalf?.name} />
                <InfoRow label="Children" value={basicInfo.no_of_children != null ? String(basicInfo.no_of_children) : null} />
                <InfoRow label="Height" value={displayHeight} />
                <InfoRow label="Weight" value={displayWeight} />
              </div>
            </SectionCard>

            {/* Location */}
            {(presentAddress?.city || presentAddress?.state || presentAddress?.country || (permanentAddress && (permanentAddress.city || permanentAddress.state))) && (
              <SectionCard title="Location" icon={MapPin}>
                <div className="space-y-0">
                  {(presentAddress?.city || presentAddress?.state || presentAddress?.country) && (
                    <>
                      <p className="text-sm text-gray-500 mb-1">Present</p>
                      <p className="font-medium text-gray-900">
                        {[presentAddress.city, presentAddress.state, presentAddress.country].filter(Boolean).join(", ")}
                      </p>
                      {presentAddress.postal_code && <p className="text-sm text-gray-500 mt-0.5">{presentAddress.postal_code}</p>}
                    </>
                  )}
                  {permanentAddress && (permanentAddress.city || permanentAddress.state) && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-sm text-gray-500 mb-1">Permanent</p>
                      <p className="font-medium text-gray-900">
                        {[permanentAddress.city, permanentAddress.state, permanentAddress.country].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
            )}

            {/* Photo Gallery */}
            {photoGallery.length > 0 && (
              <SectionCard title="Photo Gallery" icon={Star}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <Image src={mainPhoto} alt="Profile" fill className="object-cover" sizes="(max-width: 640px) 50vw, 33vw" />
                  </div>
                  {photoGallery.map((photo: any, i: number) => (
                    <div key={photo.image_id || i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <Image src={photo.image_path || mainPhoto} alt={`Photo ${i + 1}`} fill className="object-cover" sizes="33vw" />
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Education */}
            {education.length > 0 && (
              <SectionCard title="Education" icon={GraduationCap}>
                <div className="space-y-4">
                  {education.map((edu: any, index: number) => {
                    const startRaw = edu.start ?? edu.education_start
                    const endRaw = edu.end ?? edu.education_end
                    const startYear = startRaw != null && startRaw !== "" && !Number.isNaN(Number(startRaw)) ? Number(startRaw) : null
                    const endYear = endRaw != null && endRaw !== "" && !Number.isNaN(Number(endRaw)) ? Number(endRaw) : null
                    const endDisplay = edu.present ? "Present" : endYear != null ? String(endYear) : "—"
                    const startDisplay = startYear != null ? String(startYear) : "—"
                    return (
                      <div key={edu.id || index} className="border-l-2 border-rose-200 pl-4 py-1">
                        <p className="font-semibold text-gray-900">{edu.degree || "—"}</p>
                        <p className="text-gray-600 text-sm">{edu.institution || "—"}</p>
                        <p className="text-xs text-gray-500">{startDisplay} – {endDisplay}</p>
                      </div>
                    )
                  })}
                </div>
              </SectionCard>
            )}

            {/* Career */}
            {career.length > 0 && (
              <SectionCard title="Career" icon={Briefcase}>
                <div className="space-y-4">
                  {career.map((job: any, index: number) => (
                    <div key={job.id || index} className="border-l-2 border-rose-200 pl-4 py-1">
                      <p className="font-semibold text-gray-900">{job.designation || "—"}</p>
                      <p className="text-gray-600 text-sm">{job.company || "—"}</p>
                      <p className="text-xs text-gray-500">{job.start ?? "—"} – {job.present ? "Present" : job.end ?? "—"}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Physical Attributes (extra fields beyond basic) */}
            {(physicalAttributes.eye_color || physicalAttributes.hair_color || physicalAttributes.complexion || physicalAttributes.blood_group || physicalAttributes.body_type) && (
              <SectionCard title="Physical Attributes" icon={User}>
                <div className="space-y-0">
                  <InfoRow label="Eye Color" value={physicalAttributes.eye_color} />
                  <InfoRow label="Hair Color" value={physicalAttributes.hair_color} />
                  <InfoRow label="Complexion" value={physicalAttributes.complexion} />
                  <InfoRow label="Blood Group" value={physicalAttributes.blood_group} />
                  <InfoRow label="Body Type" value={physicalAttributes.body_type} />
                </div>
              </SectionCard>
            )}

            {/* Birth & Astro */}
            {(astrologies.moon_sign || astrologies.time_of_birth || astrologies.city_of_birth || astrologies.birth_state || astrologies.birth_country) && (
              <SectionCard title="Birth & Astro Details" icon={Star}>
                <div className="space-y-0">
                  <InfoRow label="Moon Sign" value={astrologies.moon_sign} />
                  <InfoRow label="Time of Birth" value={astrologies.time_of_birth} />
                  <InfoRow label="Birth Country" value={astrologies.birth_country} />
                  <InfoRow label="Birth State" value={astrologies.birth_state} />
                  <InfoRow label="Birth City" value={astrologies.city_of_birth} />
                </div>
              </SectionCard>
            )}

            {/* Hobbies & Interests */}
            {hobbiesInterest && (hobbiesInterest.hobbies?.length || hobbiesInterest.interests || hobbiesInterest.music || hobbiesInterest.books || hobbiesInterest.movies || hobbiesInterest.sports) && (
              <SectionCard title="Hobbies & Interests" icon={BookOpen}>
                {(() => {
                  const toStr = (v: unknown) =>
                    Array.isArray(v) ? v.map((x) => String(x?.name ?? x).trim()).filter(Boolean).join(", ") : v != null ? String(v).trim() : ""
                  const items = [
                    { label: "Hobbies", value: toStr(hobbiesInterest.hobbies) },
                    { label: "Interests", value: toStr(hobbiesInterest.interests) },
                    { label: "Music", value: toStr(hobbiesInterest.music) },
                    { label: "Books", value: toStr(hobbiesInterest.books) },
                    { label: "Movies", value: toStr(hobbiesInterest.movies) },
                    { label: "Sports", value: toStr(hobbiesInterest.sports) },
                  ].filter((x) => x.value)
                  return (
                    <div className="space-y-0">
                      {items.map(({ label, value }) => (
                        <InfoRow key={label} label={label} value={value} />
                      ))}
                    </div>
                  )
                })()}
              </SectionCard>
            )}

            {/* Attitude & Behavior */}
            {attitudeBehavior && (attitudeBehavior.affection || attitudeBehavior.humor || attitudeBehavior.political_views || attitudeBehavior.religious_service) && (
              <SectionCard title="Attitude & Behavior" icon={User}>
                <div className="space-y-0">
                  <InfoRow label="Affection" value={attitudeBehavior.affection} />
                  <InfoRow label="Humor" value={attitudeBehavior.humor} />
                  <InfoRow label="Political Views" value={attitudeBehavior.political_views} />
                  <InfoRow label="Religious Service" value={attitudeBehavior.religious_service} />
                </div>
              </SectionCard>
            )}

            {/* Lifestyle */}
            {lifestyles && (lifestyles.diet || lifestyles.drink || lifestyles.smoke || lifestyles.living_with) && (
              <SectionCard title="Lifestyle" icon={Home}>
                <div className="space-y-0">
                  <InfoRow label="Diet" value={lifestyles.diet} />
                  <InfoRow label="Drink" value={lifestyles.drink} />
                  <InfoRow label="Smoke" value={lifestyles.smoke} />
                  <InfoRow label="Living With" value={lifestyles.living_with} />
                </div>
              </SectionCard>
            )}

            {/* Family */}
            {familiesInformation && (familiesInformation.father || familiesInformation.mother || familiesInformation.sibling) && (
              <SectionCard title="Family Information" icon={Users}>
                <div className="space-y-0">
                  <InfoRow label="Father" value={familiesInformation.father} />
                  <InfoRow label="Mother" value={familiesInformation.mother} />
                  <InfoRow label="Siblings" value={familiesInformation.sibling} />
                </div>
              </SectionCard>
            )}

            {/* Partner Expectation */}
            {partnerExpectation && Object.keys(partnerExpectation).length > 0 && (
              <SectionCard title="Partner Expectations" icon={Heart}>
                <div className="space-y-0">
                  <InfoRow label="Height" value={partnerExpectation.height ? `${partnerExpectation.height} ft` : null} />
                  <InfoRow label="Marital Status" value={partnerExpectation.marital_status} />
                  <InfoRow label="Religion" value={partnerExpectation.religion_id} />
                  <InfoRow label="Caste" value={partnerExpectation.caste_id} />
                  <InfoRow label="Education" value={partnerExpectation.education} />
                  <InfoRow label="Profession" value={partnerExpectation.profession} />
                </div>
              </SectionCard>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6">
            <SectionCard title="Quick Facts" icon={User}>
              <div className="space-y-0">
                <InfoRow label="Age" value={basicInfo.age ? `${basicInfo.age} yrs` : null} />
                <InfoRow label="Gender" value={basicInfo.gender} />
                <InfoRow label="Marital Status" value={basicInfo.marital_status || basicInfo.maritial_status} />
                <InfoRow label="Religion" value={basicInfo.religion} />
                <InfoRow label="Caste" value={basicInfo.caste} />
                <InfoRow label="Sub Caste" value={basicInfo.sub_caste} />
                <InfoRow label="Gotra" value={basicInfo.gotra} />
                <InfoRow label="Nadi" value={basicInfo.nadi} />
                <InfoRow label="Profile For" value={basicInfo.onbehalf?.name} />
                <InfoRow label="Children" value={basicInfo.no_of_children != null ? String(basicInfo.no_of_children) : null} />
              </div>
            </SectionCard>

            {spiritualBackgrounds && (spiritualBackgrounds.religion || spiritualBackgrounds.caste || spiritualBackgrounds.sub_caste || spiritualBackgrounds.gotra || spiritualBackgrounds.nadi) && (
              <SectionCard title="Spiritual Background" icon={BookOpen}>
                <div className="space-y-0">
                  <InfoRow label="Religion" value={spiritualBackgrounds.religion} />
                  <InfoRow label="Caste" value={spiritualBackgrounds.caste} />
                  <InfoRow label="Sub Caste" value={spiritualBackgrounds.sub_caste} />
                  <InfoRow label="Gotra" value={spiritualBackgrounds.gotra} />
                  <InfoRow label="Nadi" value={spiritualBackgrounds.nadi} />
                </div>
              </SectionCard>
            )}

            {viewContactCheck && (contactDetails.email || contactDetails.phone) && (
              <SectionCard title="Contact" icon={Phone}>
                <div className="space-y-3">
                  {contactDetails.email && (
                    <a href={`mailto:${contactDetails.email}`} className="flex items-center gap-2 text-rose-600 hover:underline text-sm">
                      <Mail className="w-4 h-4 shrink-0" />
                      {contactDetails.email}
                    </a>
                  )}
                  {contactDetails.phone && (
                    <a href={`tel:${contactDetails.phone}`} className="flex items-center gap-2 text-rose-600 hover:underline text-sm">
                      <Phone className="w-4 h-4 shrink-0" />
                      {contactDetails.phone}
                    </a>
                  )}
                </div>
              </SectionCard>
            )}

            {!viewContactCheck && (
              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="pt-6 pb-6">
                  <div className="text-center">
                    <Crown className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900 mb-1">Want to connect?</h3>
                    <p className="text-sm text-gray-600 mb-4">Unlock contact details and start a conversation.</p>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white w-full">
                      Upgrade to Premium
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    }>
      <ProfilePageContent />
    </Suspense>
  )
}
