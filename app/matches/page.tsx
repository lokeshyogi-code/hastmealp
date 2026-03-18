"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Crown, Star, Check, X as XIcon } from "lucide-react"
import Image from "next/image"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/app/Context/AuthContext"

interface Country {
  id: number
  name: string
  code: string
}

type NormalizedGender = "male" | "female" | "other" | null

const COUNTRIES_CACHE_KEY = "countries_cache_v1"
const COUNTRIES_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
const MATCHES_PER_PAGE = 16

export type SortByOption = "newest" | "age_asc" | "age_desc" | "name_asc" | "name_desc"

const isRecord = (value: unknown): value is Record<string, any> =>
  typeof value === "object" && value !== null

const normalizeGender = (rawValue: unknown): NormalizedGender => {
  if (rawValue === null || rawValue === undefined) return null

  const source =
    isRecord(rawValue) && Object.keys(rawValue).length > 0
      ? rawValue.name ?? rawValue.label ?? rawValue.value ?? rawValue.id ?? ""
      : rawValue

  const normalized = String(source).trim().toLowerCase()
  if (!normalized) return null

  if (["1", "male", "m", "man", "groom"].includes(normalized)) return "male"
  if (["2", "female", "f", "woman", "bride"].includes(normalized)) return "female"
  if (["3", "other", "others", "transgender", "non-binary", "non binary"].includes(normalized)) return "other"

  return null
}

const extractGender = (source: unknown): NormalizedGender => {
  if (!isRecord(source)) return normalizeGender(source)

  return normalizeGender(
    source.gender ??
      source.gender_id ??
      source.gender_text ??
      source.gender_name ??
      source.sex ??
      source.member_gender
  )
}

const getProfileUniqueKey = (profile: any): string => {
  const userId = profile?.user_id ?? profile?.id ?? profile?.member_id
  if (userId !== null && userId !== undefined && String(userId).trim() !== "") {
    return `id:${String(userId)}`
  }

  const code = profile?.code ?? profile?.member_code
  if (code !== null && code !== undefined && String(code).trim() !== "") {
    return `code:${String(code)}`
  }

  const name = profile?.name ?? "unknown"
  const age = profile?.age ?? "unknown"
  const country = profile?.country ?? "unknown"
  return `fallback:${String(name)}:${String(age)}:${String(country)}`
}

const dedupeProfiles = (profiles: any[]): any[] => {
  const seen = new Set<string>()
  const deduped: any[] = []

  for (const profile of profiles) {
    const key = getProfileUniqueKey(profile)
    if (seen.has(key)) continue
    seen.add(key)
    deduped.push(profile)
  }

  return deduped
}

const extractProfilesFromResponse = (payload: unknown): any[] => {
  if (Array.isArray(payload)) return payload
  if (!isRecord(payload)) return []

  if (Array.isArray(payload.data)) return payload.data

  if (isRecord(payload.data) && Array.isArray(payload.data.data)) {
    return payload.data.data
  }

  if (Array.isArray(payload.profiles)) return payload.profiles

  return []
}

// Display helpers: API may return country/height as object { name } or string
const getDisplayCountry = (profile: any): string => {
  const raw = profile?.country ?? profile?.country_name ?? profile?.country_text
  if (typeof raw === "string" && raw.trim()) return raw.trim()
  if (isRecord(raw) && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
  return "—"
}

const getDisplayHeight = (profile: any): string => {
  const raw = profile?.height ?? profile?.height_text ?? profile?.height_name
  if (raw === null || raw === undefined) return "—"
  if (typeof raw === "string" && raw.trim()) return raw.trim()
  if (isRecord(raw) && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
  return "—"
}

const getDisplayName = (profile: any): string => {
  return profile?.name ?? profile?.full_name ?? profile?.member_name ?? "—"
}

const getDisplayCode = (profile: any): string => {
  return profile?.code ?? profile?.member_code ?? profile?.profile_id ?? "—"
}

const getDisplayReligion = (profile: any): string => {
  const raw = profile?.religion ?? profile?.religion_name ?? profile?.religion_text
  if (raw == null || raw === "") return "—"
  if (typeof raw === "string") return raw.trim()
  if (isRecord(raw) && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
  return "—"
}

const getDisplayMaritalStatus = (profile: any): string => {
  const raw = profile?.marital_status ?? profile?.maritial_status ?? profile?.marital_status_text
  if (raw == null || raw === "") return "—"
  if (typeof raw === "string") return raw.trim()
  if (isRecord(raw) && (raw.name ?? raw.label)) return String(raw.name ?? raw.label).trim()
  return "—"
}

const getProfileId = (profile: any): number | string => {
  return profile?.user_id ?? profile?.id ?? profile?.member_id ?? ""
}

export default function MatchesPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()
  const [matches, setMatches] = useState<any[]>([])
  const [filteredMatches, setFilteredMatches] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [ageFilter, setAgeFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [premiumFilter, setPremiumFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [shortlistedUsers, setShortlistedUsers] = useState<Set<number>>(new Set())
  const [lastShortlistAction, setLastShortlistAction] = useState<{userId: number, action: 'add' | 'remove'}|null>(null)
  const [countries, setCountries] = useState<Country[]>([])
  const [loadingCountries, setLoadingCountries] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState<SortByOption>("newest")
  const [isPaidMember, setIsPaidMember] = useState<boolean | null>(null)

  // Resolve paid status once (for button label: View Profile vs Upgrade to view)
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

  // Handle View Profile click — paid member: open profile; free: redirect to buy plan
  const handleViewProfile = async (userId: number | string) => {
    if (!userId) {
      toast({
        title: "Error",
        description: "Invalid profile ID",
        variant: "destructive",
      })
      return
    }

    const token = localStorage.getItem("token")

    if (!token || !user) {
      toast({
        title: "Login Required",
        description: "Please login to view profile",
        variant: "destructive",
      })
      sessionStorage.setItem("redirectAfterLogin", `/profile?id=${userId}`)
      router.push("/login")
      return
    }

    // Paid check: package_id !== 1 OR membership === 2 from storage; else confirm via subscription API
    const userData = localStorage.getItem("user")
    let isPaid = false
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

    if (!isPaid) {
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
            //
          }
        }
        if (subRes.ok && subJson?.result && subJson?.data) {
          const d = subJson.data
          const pkgId = d.package_id != null ? Number(d.package_id) : null
          const pkgName = (d.package_name ?? "").toString().toLowerCase().trim()
          const validityDays = d.validity_days_remaining != null ? Number(d.validity_days_remaining) : null
          const isPaidByName = ["pre", "gold", "silver", "premium", "paid"].some((s) => pkgName.includes(s))
          const isFreePlanName = !pkgName || ["free", "default"].some((s) => pkgName === s || pkgName.includes(s))
          if (pkgId !== 1 || isPaidByName || (validityDays != null && validityDays > 0) || !isFreePlanName) {
            isPaid = true
          }
        }
      } catch {
        // On API error, treat as free so user is sent to plan page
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
    if (validUserId) {
      router.push(`/profile?id=${validUserId}`)
    } else {
      toast({
        title: "Error",
        description: "Invalid profile ID",
        variant: "destructive",
      })
    }
  }

  // Handle Add to Shortlist
  const handleShortlist = async (userId: number) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to add to shortlist",
          variant: "destructive",
        })
        return
      }
      const isShortlisted = shortlistedUsers.has(userId)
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
          user_id: userId,
        }),
      })
      const data = await response.json()
      // If already added, treat as success for UI
      if ((data.result || data.status) || (data.message && data.message.toLowerCase().includes('already added'))) {
        const newShortlisted = new Set(shortlistedUsers)
        let action: 'add' | 'remove' = 'add'
        if (isShortlisted) {
          newShortlisted.delete(userId)
          action = 'remove'
        } else {
          newShortlisted.add(userId)
          action = 'add'
        }
        setShortlistedUsers(newShortlisted)
        setLastShortlistAction({ userId, action })
        setTimeout(() => {
          setLastShortlistAction((prev) => prev && prev.userId === userId ? null : prev)
        }, 2000)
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
    }
  }

  // 🔹 Fetch Countries from API (cached + async loading)
  useEffect(() => {
    const readCountriesCache = () => {
      try {
        const raw = localStorage.getItem(COUNTRIES_CACHE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (!parsed || !Array.isArray(parsed.data) || typeof parsed.ts !== "number") return null
        if (Date.now() - parsed.ts > COUNTRIES_CACHE_TTL_MS) return null
        return parsed.data as Country[]
      } catch {
        return null
      }
    }

    const writeCountriesCache = (data: Country[]) => {
      try {
        localStorage.setItem(
          COUNTRIES_CACHE_KEY,
          JSON.stringify({ data, ts: Date.now() })
        )
      } catch {
        // Ignore cache write errors
      }
    }

    const fetchCountries = async () => {
      try {
        setLoadingCountries(true)
        const response = await fetch("/api/proxy/countries", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (response.ok) {
          const data = await response.json()
          if (data.data && Array.isArray(data.data)) {
            setCountries(data.data)
            writeCountriesCache(data.data)
          }
        }
      } catch (err: any) {
        console.error("Error fetching countries:", err)
      } finally {
        setLoadingCountries(false)
      }
    }

    const cached = readCountriesCache()
    if (cached && cached.length > 0) {
      setCountries(cached)
      setLoadingCountries(false)
      return
    }

    // Fetch countries immediately so the country filter dropdown is ready on first load
    fetchCountries()
  }, [])

  // 🔹 API se data fetch karna (server-side pagination + sort)
  const fetchMatchesPage = async (pageNum: number) => {
    const token = localStorage.getItem("token")
    if (!token) {
      setError("Please login to view matches")
      setLoading(false)
      return
    }

    const params = new URLSearchParams()
    params.set("page", String(pageNum))
    params.set("per_page", String(MATCHES_PER_PAGE))
    params.set("sort_by", sortBy)
    if (searchTerm.trim()) params.set("search", searchTerm.trim())
    if (ageFilter && ageFilter !== "all") {
      const [minAge, maxAge] = ageFilter.split("-").map(Number)
      params.set("age_min", String(minAge))
      params.set("age_max", String(maxAge))
    }
    if (premiumFilter === "premium") params.set("membership", "2")
    else if (premiumFilter === "free") params.set("membership", "1")

    const url = `/api/proxy/member/home-with-login?${params}`
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }

    const payload: any = await response.json()
    const list = extractProfilesFromResponse(payload)
    const meta = payload?.meta ?? {}
    const total = Number(meta.total) ?? list.length
    const lastPage = Number(meta.last_page) ?? 1
    const currentPageFromApi = Number(meta.current_page) ?? pageNum

    setMatches(list)
    // Do not set filteredMatches here — the location-filter useEffect derives it from matches + locationFilter
    // so the country filter works on first load and when changing pages without overwriting the user's selection
    setTotalCount(total)
    setTotalPages(Math.max(1, lastPage))
    setCurrentPage(currentPageFromApi)
  }

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true)
        setError("")
        const token = localStorage.getItem("token")
        if (!token) {
          setError("Please login to view matches")
          setLoading(false)
          return
        }
        await fetchMatchesPage(1)
      } catch (err: any) {
        console.error("Error fetching matches:", err)
        setError(err.message || "Failed to fetch matches. Please try again.")
        setMatches([])
        setFilteredMatches([])
        setTotalCount(0)
        setTotalPages(1)
        setCurrentPage(1)
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [user, sortBy, searchTerm, ageFilter, premiumFilter])

  // When user clicks Next/Previous, load that page
  const goToPage = (pageNum: number) => {
    const p = Math.max(1, Math.min(pageNum, totalPages))
    if (p === currentPage) return
    setLoading(true)
    fetchMatchesPage(p).finally(() => setLoading(false))
  }

  // 🔹 Location filter (client-side on current page only). Single source of truth for filteredMatches
  // so country filter works on first load and when matches load without requiring a refresh.
  useEffect(() => {
    if (!locationFilter || locationFilter === "all") {
      setFilteredMatches(matches)
      return
    }
    const filtered = matches.filter((match) =>
      getDisplayCountry(match).toLowerCase().includes(locationFilter.toLowerCase())
    )
    setFilteredMatches(filtered)
  }, [locationFilter, matches])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header Section */}
      <section className="pt-20 pb-8 px-4 md:px-6 bg-gradient-to-r from-[#800000] via-[#FF6600] to-[#FFCC00]">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center text-white">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Find Your Perfect Match</h1>
            <p className="text-base sm:text-lg md:text-xl text-rose-100 mb-6 sm:mb-8 px-2">
              Browse through thousands of verified profiles
            </p>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl max-w-6xl mx-auto border border-gray-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                <div className="relative sm:col-span-2 lg:col-span-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                  <Input
                    placeholder="Search by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 sm:pl-10 h-12 w-full text-sm sm:text-base text-gray-900 bg-gray-50 border-transparent hover:border-gray-200 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all rounded-lg"
                  />
                </div>
                <Select value={ageFilter} onValueChange={setAgeFilter}>
                  <SelectTrigger className="h-12 w-full text-sm sm:text-base text-gray-900 bg-gray-50 border-transparent hover:border-gray-200 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all rounded-lg">
                    <SelectValue placeholder="Age Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ages</SelectItem>
                    <SelectItem value="18-25">18-25 years</SelectItem>
                    <SelectItem value="26-30">26-30 years</SelectItem>
                    <SelectItem value="31-40">31-40 years</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="h-12 w-full text-sm sm:text-base text-gray-900 bg-gray-50 border-transparent hover:border-gray-200 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all rounded-lg">
                    <SelectValue placeholder={loadingCountries ? "Loading..." : "All Countries"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Countries</SelectItem>
                    {loadingCountries ? (
                      <div className="px-2 py-1.5 text-sm text-gray-500">Loading countries...</div>
                    ) : countries.length > 0 ? (
                      countries.map((country) => (
                        <SelectItem key={country.id} value={country.name}>
                          {country.name}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="px-2 py-1.5 text-sm text-gray-500">No countries available</div>
                    )}
                  </SelectContent>
                </Select>
                <Select value={premiumFilter} onValueChange={setPremiumFilter}>
                  <SelectTrigger className="h-12 w-full text-sm sm:text-base text-gray-900 bg-gray-50 border-transparent hover:border-gray-200 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all rounded-lg">
                    <SelectValue placeholder="Membership" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Memberships</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortByOption)}>
                  <SelectTrigger className="h-12 w-full text-sm sm:text-base text-gray-900 bg-gray-50 border-transparent hover:border-gray-200 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all rounded-lg">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest first</SelectItem>
                    <SelectItem value="age_asc">Age: Low to High</SelectItem>
                    <SelectItem value="age_desc">Age: High to Low</SelectItem>
                    <SelectItem value="name_asc">Name: A–Z</SelectItem>
                    <SelectItem value="name_desc">Name: Z–A</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="h-12 w-full bg-rose-500 hover:bg-rose-600 text-white font-medium text-sm sm:text-base rounded-lg transition-colors shadow-md hover:shadow-lg sm:col-span-2 lg:col-span-1">
                  <Filter className="w-4 h-4 mr-2" />
                  <span>Search</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="py-8 sm:py-12 pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              {totalCount > 0
                ? `Matches ${(currentPage - 1) * MATCHES_PER_PAGE + 1}–${Math.min(currentPage * MATCHES_PER_PAGE, totalCount)} of ${totalCount}`
                : "Matches"}
            </h2>
            <p className="text-sm text-gray-600 font-medium">Total members: {totalCount}</p>
          </div>

          {/* Matches List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto mb-4"></div>
              <p className="text-gray-600 text-base sm:text-lg">Loading matches...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 text-base sm:text-lg">{error}</p>
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-base sm:text-lg">No matches found. Try adjusting your filters.</p>
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 items-stretch">
            {filteredMatches.map((match) => {
              const profileId = getProfileId(match)
              const numId = typeof profileId === "number" ? profileId : Number(profileId)
              const isValidNumId = typeof numId === "number" && !Number.isNaN(numId)
              return (
              <Card key={String(profileId)} className="overflow-hidden bg-white shadow-md hover:shadow-xl transition-all duration-200 flex flex-col min-h-[420px] border border-gray-200/80 rounded-xl">
                {/* Fixed-height image block */}
                <div className="relative w-full aspect-[4/3] min-h-[160px] max-h-[220px] bg-gray-100 flex-shrink-0 rounded-t-xl overflow-hidden">
                  <Image
                    src={match.photo || "/placeholder-user.jpg"}
                    alt={getDisplayName(match)}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute top-2 right-2">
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
                      onClick={() => isValidNumId && handleShortlist(numId)}
                      disabled={!isValidNumId}
                      className="text-sm h-10 flex-1 relative border-gray-300"
                    >
                      {lastShortlistAction && isValidNumId && lastShortlistAction.userId === numId ? (
                        lastShortlistAction.action === "add" ? (
                          <>
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            <span className="font-semibold text-green-600">Shortlisted!</span>
                          </>
                        ) : (
                          <>
                            <XIcon className="w-4 h-4 mr-2 text-red-500" />
                            <span className="font-semibold text-red-600">Removed!</span>
                          </>
                        )
                      ) : (
                        <>
                          <Star className={`w-4 h-4 mr-2 ${isValidNumId && shortlistedUsers.has(numId) ? "fill-amber-400 text-amber-500" : "text-gray-500"}`} fill={isValidNumId && shortlistedUsers.has(numId) ? "currentColor" : "none"} />
                          {isValidNumId && shortlistedUsers.has(numId) ? "Shortlisted" : "Shortlist"}
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
            })}
          </div>

          {/* Pagination: Next/Previous */}
          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <span className="text-sm text-gray-600">
                Showing {(currentPage - 1) * MATCHES_PER_PAGE + 1}–{Math.min(currentPage * MATCHES_PER_PAGE, totalCount)} of {totalCount}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
              <span className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          )}
          </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
