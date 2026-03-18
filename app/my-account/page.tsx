"use client"

import { Suspense, useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Camera, Edit3, Crown, Star, X, Heart, Check, Wallet, TrendingUp, TrendingDown, Loader2, CreditCard, Receipt, MapPin, User, Calendar } from "lucide-react"
import Image from "next/image"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import axios from "axios"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { AddressSection, AstronomicSection, AttitudeBehaviorSection, CareerSection, EducationSection } from "@/components/account-sections"
import { CASTE_SUBCASTE_MAP } from "@/data/caste-options"
import { spiritualBackgroundApi } from "@/lib/matrimonialApi"

const RELIGIONS = [
  "Hindu",
  "Muslim",
  "Christian",
  "Sikh",
  "Buddhist",
  "Jain",
  "Parsi",
  "Jewish",
  "Atheist",
  "Agnostic",
  "Spiritual",
  "Other",
]

const CASTES = Object.keys(CASTE_SUBCASTE_MAP)

const normalizeCaste = (casteValue: string) => {
  if (!casteValue) {
    return { caste: "", casteOther: "" }
  }
  if (CASTE_SUBCASTE_MAP[casteValue]) {
    return { caste: casteValue, casteOther: "" }
  }
  return { caste: "Other", casteOther: casteValue }
}

const normalizeSubCaste = (casteValue: string, subCasteValue: string) => {
  if (!subCasteValue) {
    return { subCaste: "", subCasteOther: "" }
  }
  const options = CASTE_SUBCASTE_MAP[casteValue] || []
  if (options.includes(subCasteValue)) {
    return { subCaste: subCasteValue, subCasteOther: "" }
  }
  return { subCaste: "Other", subCasteOther: subCasteValue }
}

// Normalize string for option match (e.g. unify quote chars so "4'3"" matches option "4'3\"")
const normalizeForMatch = (s: string): string =>
  String(s || "").trim().replace(/[\u201C\u201D\u201E\u201F"]/g, '"').replace(/[\u2018\u2019\u201A\u201B']/g, "'")

const normalizeOtherOption = (value: string, options: string[]) => {
  if (!value) {
    return { selected: "", other: "" }
  }
  const trimmed = value.trim()
  if (options.includes(trimmed)) {
    return { selected: trimmed, other: "" }
  }
  // Try matching after normalizing quotes (API may use different quote characters)
  const normalizedValue = normalizeForMatch(value)
  const matched = options.find((opt) => normalizeForMatch(opt) === normalizedValue)
  if (matched) {
    return { selected: matched, other: "" }
  }
  return { selected: "Other", other: trimmed }
}

// Normalize API height (e.g. 5.5 decimal feet or "5'6\"") to dropdown format "5'6\"" so it matches HEIGHT_OPTIONS
const toHeightOptionValue = (val: any): string => {
  if (val == null || val === "") return ""
  const s = typeof val === "string" ? val.trim() : String(val)
  if (!s) return ""
  // Already in ft'in" format (e.g. 4'3" or 4'3")
  const ftInMatch = s.match(/^(\d+)'?\s*(\d+)\s*"?$/)
  if (ftInMatch) {
    const feet = parseInt(ftInMatch[1], 10)
    const inches = parseInt(ftInMatch[2], 10)
    return `${feet}'${inches}"`
  }
  // Decimal feet (e.g. 4.25 = 4'3")
  const n = Number(s)
  if (!Number.isNaN(n) && n >= 0) {
    const feet = Math.floor(n)
    const inches = Math.round((n - feet) * 12)
    return `${feet}'${inches}"`
  }
  return s
}

// Normalize API weight (e.g. 55 or "55") to dropdown format "55 kg" so it matches WEIGHT_OPTIONS / public options
const toWeightOptionValue = (val: any): string => {
  if (val == null || val === "") return ""
  const s = typeof val === "string" ? val.trim() : String(val)
  if (!s) return ""
  const n = Number(s)
  if (!Number.isNaN(n) && n >= 0 && !s.toLowerCase().includes("kg")) return `${Math.round(n)} kg`
  return s
}

const GOTRAS = [
  "Bharadwaj",
  "Kashyap",
  "Vashishtha",
  "Vishwamitra",
  "Gautam",
  "Atri",
  "Agastya",
  "Shandilya",
  "Kaushik",
  "Parashar",
  "Pulastya",
  "Angirasa",
  "Bhrigu",
  "Jamadagni",
  "Koundinya",
  "Other",
]

const NADIS = [
  "Adi",
  "Madhya",
  "Antya",
  "Other",
]

const SELECT_EMPTY_VALUE = "__none__" // Radix Select doesn't allow value=""

const MARITAL_STATUS_OPTIONS = [
  "Never Married",
  "Married",
  "Divorced",
  "Widowed",
  "Separated",
  "Annulled",
  "Other",
]

const GENDER_OPTIONS = ["Male", "Female", "Other"] as const

const HEIGHT_OPTIONS = [
  "4'0\"",
  "4'1\"",
  "4'2\"",
  "4'3\"",
  "4'4\"",
  "4'5\"",
  "4'6\"",
  "4'7\"",
  "4'8\"",
  "4'9\"",
  "4'10\"",
  "4'11\"",
  "5'0\"",
  "5'1\"",
  "5'2\"",
  "5'3\"",
  "5'4\"",
  "5'5\"",
  "5'6\"",
  "5'7\"",
  "5'8\"",
  "5'9\"",
  "5'10\"",
  "5'11\"",
  "6'0\"",
  "6'1\"",
  "6'2\"",
  "6'3\"",
  "6'4\"",
  "6'5\"",
  "6'6\"",
  "6'7\"",
  "Other",
]

const WEIGHT_OPTIONS = Array.from({ length: 66 }, (_, index) => `${35 + index} kg`).concat("Other")

const normalizeMaritalStatus = (rawValue: string) => {
  if (!rawValue) {
    return { maritalStatus: "", maritalStatusOther: "" }
  }

  const trimmed = String(rawValue).trim()
  if (!trimmed) {
    return { maritalStatus: "", maritalStatusOther: "" }
  }

  const normalized = trimmed.toLowerCase()
  const directMatch = MARITAL_STATUS_OPTIONS.find(
    (status) => status.toLowerCase() === normalized
  )
  if (directMatch) {
    if (directMatch === "Other") {
      return { maritalStatus: "Other", maritalStatusOther: "" }
    }
    return { maritalStatus: directMatch, maritalStatusOther: "" }
  }

  if (["single", "never married", "never_married", "never-married", "unmarried"].includes(normalized)) {
    return { maritalStatus: "Never Married", maritalStatusOther: "" }
  }
  if (["married"].includes(normalized)) {
    return { maritalStatus: "Married", maritalStatusOther: "" }
  }
  if (["divorced"].includes(normalized)) {
    return { maritalStatus: "Divorced", maritalStatusOther: "" }
  }
  if (["widowed", "widow", "widower"].includes(normalized)) {
    return { maritalStatus: "Widowed", maritalStatusOther: "" }
  }
  if (["separated", "seperated"].includes(normalized)) {
    return { maritalStatus: "Separated", maritalStatusOther: "" }
  }
  if (["annulled", "annulment"].includes(normalized)) {
    return { maritalStatus: "Annulled", maritalStatusOther: "" }
  }
  if (["other", "others"].includes(normalized)) {
    return { maritalStatus: "Other", maritalStatusOther: "" }
  }

  return { maritalStatus: "Other", maritalStatusOther: trimmed }
}

const normalizeGender = (rawValue: any): string => {
  if (rawValue === null || rawValue === undefined) return ""

  const source =
    typeof rawValue === "object"
      ? rawValue.name ?? rawValue.label ?? rawValue.value ?? rawValue.id ?? ""
      : rawValue

  const normalized = String(source).trim().toLowerCase()
  if (!normalized) return ""

  if (["1", "male", "m"].includes(normalized)) return "Male"
  if (["2", "female", "f"].includes(normalized)) return "Female"
  if (["3", "other", "others", "transgender", "non-binary", "non binary"].includes(normalized)) return "Other"

  return ""
}

const calculateAge = (dob: string): string => {
  if (!dob) return ""
  const birth = new Date(dob)
  if (isNaN(birth.getTime())) return ""
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--
  return age >= 0 ? String(age) : ""
}

const getGenderApiValue = (gender: string): number | "" => {
  const normalizedGender = normalizeGender(gender)
  if (normalizedGender === "Male") return 1
  if (normalizedGender === "Female") return 2
  if (normalizedGender === "Other") return 3

  const numeric = Number(gender)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : ""
}

interface SubscriptionPlan {
  package_id: number
  name: string
  price_text: string
  validity_text: string
  features: string[]
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    package_id: 1,
    name: "Free",
    price_text: "Free",
    validity_text: "3 months",
    features: [
      "Express Interest – 100",
      "Photo Gallery – 100",
      "Profile Viewers – 100",
      "Profile Image View – 100",
      "Gallery Image View – 100",
    ],
  },
  {
    package_id: 2,
    name: "Gold",
    price_text: "₹551",
    validity_text: "1 year",
    features: [
      "Express Interest – Unlimited",
      "Photo Gallery – Unlimited",
      "Contact Details Access",
      "Profile Viewers – Unlimited",
      "Profile Image View – Unlimited",
      "Gallery Image View – Unlimited",
      "Auto Profile Match",
    ],
  },
]

export default function MyAccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MyAccountPageInner />
    </Suspense>
  )
}

function MyAccountPageInner() {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const searchParams = useSearchParams()
  const router = useRouter()
  const validTabs = ["profile", "shortlists", "activity", "preferences", "subscription"]
  const [activeTab, setActiveTab] = useState<string>("profile")
  const [currentPackageId, setCurrentPackageId] = useState<number>(1)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [photoLoading, setPhotoLoading] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [shortlists, setShortlists] = useState<any[]>([])
  const [shortlistsLoading, setShortlistsLoading] = useState(false)
  const [onBehalfOptions, setOnBehalfOptions] = useState<any[]>([])
  const [onBehalfLoading, setOnBehalfLoading] = useState(false)

  // Public lookup APIs (no auth) — /religions, /castes/{id}, /sub-castes/{id}, /gotras/{id}, /nadis/{id}, /marital-statuses, /genders, /on-behalf
  const [publicReligions, setPublicReligions] = useState<{ id: number; name: string }[]>([])
  const [publicCastes, setPublicCastes] = useState<{ id: number; name: string }[]>([])
  const [publicSubCastes, setPublicSubCastes] = useState<{ id: number; name: string }[]>([])
  const [publicGotras, setPublicGotras] = useState<{ id: number; name: string }[]>([])
  const [publicNadis, setPublicNadis] = useState<{ id: number; name: string }[]>([])
  const [publicMaritalStatuses, setPublicMaritalStatuses] = useState<{ id: number; name: string }[]>([])
  const [publicGenders, setPublicGenders] = useState<{ id: number; name: string }[]>([])
  const [publicHeightOptions, setPublicHeightOptions] = useState<{ id: number; name: string }[]>([])
  const [publicWeightOptions, setPublicWeightOptions] = useState<{ id: number; name: string }[]>([])
  const [publicHobbyOptions, setPublicHobbyOptions] = useState<string[]>([])
  const [publicLookupLoading, setPublicLookupLoading] = useState(true)
  
  // Wallet states
  const [walletBalance, setWalletBalance] = useState<any>(null)
  const [walletTransactions, setWalletTransactions] = useState<any[]>([])
  const [withdrawHistory, setWithdrawHistory] = useState<any[]>([])
  const [walletLoading, setWalletLoading] = useState(false)

  // Subscription / plan states (from GET /member/subscription)
  const [subscriptionData, setSubscriptionData] = useState<{
    package_id?: number
    package_name?: string
    validity_end?: string | null
    validity_days_remaining?: number | null
    express_interest_limit?: number
    express_interest_used?: number
    remaining_interest?: number
    photo_gallery_limit?: number
    photo_gallery_used?: number
    profile_viewers_limit?: number
    profile_viewers_used?: number
    contact_view_limit?: number
    remaining_contact_view?: number
    gallery_image_view_limit?: number
    remaining_gallery_image_view?: number
  } | null>(null)
  const [subscriptionLoading, setSubscriptionLoading] = useState(false)
  const [paymentHistory, setPaymentHistory] = useState<any[]>([])
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false)
  
  // Interests states
  const [myInterests, setMyInterests] = useState<any[]>([])
  const [interestRequests, setInterestRequests] = useState<any[]>([])
  const [acceptedInterests, setAcceptedInterests] = useState<any[]>([])
  const [interestsLoading, setInterestsLoading] = useState(false)

  const [sessionUser, setSessionUser] = useState<any>(null)

  // Hobbies states
  const [hobbies, setHobbies] = useState<string[]>([])
  const [hobbiesLoading, setHobbiesLoading] = useState(false)
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([])

  // Spiritual background states
  const [spiritualData, setSpiritualData] = useState<any>({
    religion_id: "",
    caste_id: "",
    sub_caste_id: "",
    gotra_id: "",
    nadi_id: "",
    ethnicity: "",
    personal_value: "",
    family_value_id: "",
    community_value: "",
  })
  const [spiritualReligions, setSpiritualReligions] = useState<any[]>([])
  const [spiritualCastes, setSpiritualCastes] = useState<any[]>([])
  const [spiritualSubCastes, setSpiritualSubCastes] = useState<any[]>([])
  const [spiritualGotras, setSpiritualGotras] = useState<any[]>([])
  const [spiritualNadis, setSpiritualNadis] = useState<any[]>([])
  const [spiritualLoading, setSpiritualLoading] = useState(true)
  const [spiritualSaving, setSpiritualSaving] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)

  const [profileData, setProfileData] = useState<any>({
    memberId: undefined as number | undefined,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    age: "",
    religion: "",
    religionOther: "",
    caste: "",
    subCaste: "",
    casteOther: "",
    subCasteOther: "",
    gotra: "",
    gotraOther: "",
    nadi: "",
    nadiOther: "",
    maritalStatus: "",
    maritalStatusOther: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    onbehalf: "",
    onbehalfId: "",
    photo: "",
    profession: "",
    introduction: "",
    height: "",
    heightOther: "",
    weight: "",
    weightOther: "",
    hobbies: "",
    children: "",
  })
  const subCasteOptions = publicSubCastes.length > 0
    ? publicSubCastes.map((s) => s.name)
    : profileData.caste
      ? CASTE_SUBCASTE_MAP[profileData.caste] || []
      : []
  const resolvedOnBehalfOptions = (() => {
    const options = Array.isArray(onBehalfOptions) ? [...onBehalfOptions] : []
    if (profileData.onbehalfId && profileData.onbehalf) {
      const exists = options.some((item: any) => String(item.id) === String(profileData.onbehalfId))
      if (!exists) {
        options.push({ id: String(profileData.onbehalfId), name: profileData.onbehalf })
      }
    }
    return options
  })()

  const [accountStats] = useState({
    profileViews: 1247,
    interestsReceived: 89,
    messagesReceived: 156,
    profileCompleteness: 85,
    memberSince: "January 2024",
    lastLogin: "2 hours ago",
    isPremium: true,
  })

  useEffect(() => {
    const tabParam = searchParams.get("tab")
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  // ?edit=1 — auto-fill all fields for quick testing (edit mode on immediately; test data after short delay so it sticks)
  useEffect(() => {
    if (typeof window === "undefined" || searchParams.get("edit") !== "1") return
    setIsEditing(true)
    const t = setTimeout(() => {
      setProfileData((prev: any) => ({
        ...prev,
        firstName: "Test",
        lastName: "User",
        email: prev.email || "test@example.com",
        phone: "9876543210",
        age: "25",
        religion: "Hindu",
        caste: "Brahmin",
        subCaste: "Audichya",
        gotra: "Bharadwaj",
        nadi: "Adi",
        maritalStatus: "Never Married",
        dateOfBirth: "2000-01-15",
        gender: "Male",
        onbehalf: "Self",
        onbehalfId: "7",
        height: "5'6\"",
        weight: "65 kg",
        children: 0,
        introduction: "Test profile for quick save testing.",
        hobbies: "Reading, Traveling, Music",
      }))
      setSelectedHobbies(["Reading", "Traveling", "Music"])
    }, 400)
    return () => clearTimeout(t)
  }, [searchParams])

  useEffect(() => {
    if (typeof window === "undefined") return
    const userData = localStorage.getItem("user")
    if (!userData) return
    try {
      const user = JSON.parse(userData)
      setSessionUser(user)
      const pkgId = user?.package_id || user?.package?.package_id || 1
      setCurrentPackageId(Number(pkgId) || 1)

      // Pre-populate profileData from localStorage so it shows immediately (including member id for updates)
      const numId = user?.id ?? user?.member_id
      setProfileData((prev: any) => ({
        ...prev,
        memberId: numId != null ? Number(numId) : prev.memberId,
        firstName: user?.first_name || user?.firs_name || user?.name?.split(" ")[0] || prev.firstName,
        lastName: user?.last_name || user?.name?.split(" ").slice(1).join(" ") || prev.lastName,
        email: user?.email || prev.email,
        phone: user?.phone || user?.mobile || prev.phone,
        photo: user?.photo || user?.profile_photo || prev.photo,
        idCode: user?.code ?? prev.idCode,
        gender: normalizeGender(user?.gender ?? user?.gender_id ?? "") || prev.gender,
      }))
    } catch {
      setCurrentPackageId(1)
    }
  }, [])

  // Public lookup API helper: GET /api/proxy/{path}, response { result, data: [{ id, name }] }
  const fetchPublicLookup = async (path: string): Promise<{ id: number; name: string }[]> => {
    try {
      const res = await fetch(`/api/proxy/${path}`)
      const json = await res.json()
      const list = json?.result && Array.isArray(json?.data) ? json.data : []
      return list.map((item: any) => ({
        id: Number(item?.id ?? 0),
        name: String(item?.name ?? item?.label ?? "").trim(),
      })).filter((x: { id: number; name: string }) => x.id && x.name)
    } catch {
      return []
    }
  }

  useEffect(() => {
    const loadPublicLookups = async () => {
      setPublicLookupLoading(true)
      try {
        const [religions, maritalStatuses, genders, onBehalfRaw, heightOpts, weightOpts, hobbyOpts] = await Promise.all([
          fetchPublicLookup("religions"),
          fetchPublicLookup("marital-statuses"),
          fetchPublicLookup("genders"),
          spiritualBackgroundApi.getOnBehalf(),
          spiritualBackgroundApi.getHeightOptions(),
          spiritualBackgroundApi.getWeightOptions(),
          spiritualBackgroundApi.getHobbyOptions(),
        ])
        setPublicReligions(religions)
        setPublicMaritalStatuses(maritalStatuses)
        setPublicGenders(genders)
        setPublicHeightOptions(Array.isArray(heightOpts) && heightOpts.length > 0 && typeof heightOpts[0] === "object" && heightOpts[0] !== null && "id" in heightOpts[0]
          ? heightOpts as { id: number; name: string }[]
          : [])
        setPublicWeightOptions(Array.isArray(weightOpts) && weightOpts.length > 0 && typeof weightOpts[0] === "object" && weightOpts[0] !== null && "id" in weightOpts[0]
          ? weightOpts as { id: number; name: string }[]
          : [])
        const hobbyList = Array.isArray(hobbyOpts) ? hobbyOpts : []
        setPublicHobbyOptions(hobbyList)
        if (hobbyList.length > 0) setHobbies(hobbyList)
        setOnBehalfOptions(
          Array.isArray(onBehalfRaw)
            ? onBehalfRaw.map((o) => ({ id: String(o.id), name: o.name }))
            : []
        )
      } catch (e) {
        console.error("Public lookups error:", e)
      } finally {
        setPublicLookupLoading(false)
      }
    }
    loadPublicLookups()
  }, [])

  // When religion is selected, fetch castes (by religion_id) and nadis (by religion_id)
  useEffect(() => {
    const religionName = profileData.religion?.trim()
    if (!religionName || publicReligions.length === 0) {
      setPublicCastes([])
      setPublicNadis([])
      setPublicSubCastes([])
      setPublicGotras([])
      return
    }
    const religionId = publicReligions.find((r) => r.name === religionName)?.id
    if (!religionId) {
      setPublicCastes([])
      setPublicNadis([])
      return
    }
    const load = async () => {
      const [castes, nadis, gotras] = await Promise.all([
        fetchPublicLookup(`castes/${religionId}`),
        fetchPublicLookup(`nadis/${religionId}`),
        fetchPublicLookup("gotras/1"), // All gotras (backend returns full list; id ignored)
      ])
      setPublicCastes(castes)
      setPublicNadis(nadis)
      setPublicGotras(gotras)
    }
    load()
  }, [profileData.religion, publicReligions])

  // When caste is selected, fetch sub-castes (by caste_id)
  useEffect(() => {
    const casteName = profileData.caste?.trim()
    if (!casteName || publicCastes.length === 0) {
      setPublicSubCastes([])
      return
    }
    const casteId = publicCastes.find((c) => c.name === casteName)?.id
    if (!casteId) return
    fetchPublicLookup(`sub-castes/${casteId}`).then(setPublicSubCastes)
  }, [profileData.caste, publicCastes])

  // 🔹 Fetch profile data
  useEffect(() => {
    const userData = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (!userData || !token) {
      console.log("User not logged in")
      setLoading(false)
      return
    }

    let user: any = null
    try {
      user = JSON.parse(userData)
    } catch {
      setLoading(false)
      return
    }

    const userId = user?.id
    if (!userId) {
      setLoading(false)
      return
    }

    // Render the page immediately; refresh profile data in background.
    setLoading(false)

    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `/api/proxy/member/public-profile/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            timeout: 30000,
          }
        )

        console.log("API Response:", response.data)

        const profileInfo = response.data?.data
        // If API returned result:false or no data, fall back to basic-info
        if (!profileInfo || response.data?.result === false) {
          console.warn("public-profile failed, falling back to basic-info:", response.data?.message)
          fetchBasicInfo()
          return
        }
        if (profileInfo) {
          try {
            setProfile(profileInfo)

            // 🟢 Map API data correctly (backend may send string or { id, name } for some fields)
            const basic = profileInfo.basic_info || {}
            const address = profileInfo.present_address || {}
            const photo = profileInfo.photo || "/placeholder.svg"
            const contactdetails = profileInfo.contact_details || {}
            // User's own height/weight: from physical_attributes, then basic_info (not partner_expectation)
            const physicaldetails = profileInfo.physical_attributes || {}
            const intoductions = profileInfo.introduction || {}

            // Helper: extract string from field that may be object {id, name} or plain string
            const extractStr = (val: any): string => {
              if (val == null && val !== 0) return ""
              if (typeof val === "string") return val.trim()
              if (typeof val === "object") return String(val?.name ?? val?.label ?? val?.title ?? val?.value ?? "").trim()
              return String(val)
            }
            const safeName = (val: any): string => extractStr(val)
            const safeId = (val: any): string | number => {
              if (val == null) return ""
              if (typeof val === "object" && val !== null && ("id" in val || "value" in val)) return val.id ?? val.value ?? ""
              return ""
            }

            const religionStr = extractStr(basic.religion)
            const casteStr = extractStr(basic.caste)
            const subCasteStr = extractStr(basic.sub_caste || basic.subcaste)
            const gotraStr = extractStr(basic.gotra)
            const nadiStr = extractStr(basic.nadi)
            const maritalStr = extractStr(basic.marital_status || basic.maritial_status)
            const heightStr = extractStr(physicaldetails?.height || basic.height)
            const weightStr = extractStr(physicaldetails?.weight || basic.weight)
            const heightForSelect = toHeightOptionValue(physicaldetails?.height ?? basic.height ?? heightStr)
            const weightForSelect = toWeightOptionValue(physicaldetails?.weight ?? basic.weight ?? weightStr)

            const dob = basic.date_of_birth || ""
            const computedAge = (basic.age && Number(basic.age) > 0)
              ? String(basic.age)
              : calculateAge(dob)

            const normalizedCaste = normalizeCaste(casteStr)
            const normalizedSubCaste = normalizeSubCaste(normalizedCaste.caste, subCasteStr)
            const normalizedReligion = normalizeOtherOption(religionStr, RELIGIONS)
            const normalizedGotra = normalizeOtherOption(gotraStr, GOTRAS)
            const normalizedNadi = normalizeOtherOption(nadiStr, NADIS)
            const normalizedMaritalStatus = normalizeMaritalStatus(maritalStr)
            const heightOptions = publicHeightOptions.length ? publicHeightOptions.map((h) => h.name) : HEIGHT_OPTIONS
            const weightOptions = publicWeightOptions.length ? publicWeightOptions.map((w) => w.name) : WEIGHT_OPTIONS
            const normalizedHeight = normalizeOtherOption(heightForSelect || heightStr, heightOptions)
            const normalizedWeight = normalizeOtherOption(weightForSelect || weightStr, weightOptions)
            const profileMemberId =
              profileInfo?.id ?? profileInfo?.user_id ?? profileInfo?.member_id ?? basic?.id ?? basic?.member_id ?? userId
            setProfileData({
              memberId: profileMemberId != null ? Number(profileMemberId) : undefined,
              firstName: basic.firs_name || basic.first_name || "",
              lastName: basic.last_name || "",
              email: contactdetails?.email ?? basic.email ?? "",
              phone: basic.mobile || basic.phone || contactdetails?.phone || "",
              age: computedAge,
              dateOfBirth: dob,
              religion: normalizedReligion.selected,
              religionOther: normalizedReligion.other,
              idCode: basic.code || "",
              caste: normalizedCaste.caste,
              casteOther: normalizedCaste.casteOther,
              subCaste: normalizedSubCaste.subCaste,
              subCasteOther: normalizedSubCaste.subCasteOther,
              gotra: normalizedGotra.selected,
              gotraOther: normalizedGotra.other,
              nadi: normalizedNadi.selected,
              nadiOther: normalizedNadi.other,
              maritalStatus: normalizedMaritalStatus.maritalStatus,
              maritalStatusOther: normalizedMaritalStatus.maritalStatusOther,
              gender: normalizeGender(
                extractStr(basic.gender) || (basic.gender_id ?? basic.gender_text ?? basic.gender_name ?? "")
              ),
              address: (address && typeof address === "object" ? address?.city || address?.address : "") || "",
              onbehalf: safeName(basic.onbehalf) || basic.onbehalf_name || "",
              onbehalfId: String(safeId(basic.onbehalf) || basic.onbehalf_id || basic.on_behalf || ""),
              photo: basic.photo || profileInfo.photo || photo,
              profession: basic.occupation || basic.profession || "",
              height: normalizedHeight.selected,
              heightOther: normalizedHeight.other,
              weight: normalizedWeight.selected,
              weightOther: normalizedWeight.other,
              introduction: (intoductions && typeof intoductions === "object" ? intoductions?.introduction : "") || (typeof profileInfo.introduction === "object" ? profileInfo.introduction?.introduction : "") || "",
              hobbies: (() => {
                const h = profileInfo.hobbies_interest?.hobbies
                if (Array.isArray(h)) return h.map((x: any) => String(x?.name ?? x).trim()).filter(Boolean).join(", ")
                return h != null ? String(h).trim() : ""
              })(),
            })
            // Sync selectedHobbies from public-profile hobbies_interest
            const hi = profileInfo.hobbies_interest?.hobbies
            if (Array.isArray(hi) && hi.length > 0) {
              setSelectedHobbies(hi.map((x: any) => String(x?.name ?? x).trim()).filter(Boolean))
            }
          } catch (parseErr: any) {
            console.warn("Error parsing public-profile response, falling back to basic-info:", parseErr?.message || parseErr)
            fetchBasicInfo()
          }
        }
      } catch (error: any) {
        const status = error.response?.status
        const body = error.response?.data
        const msg = body?.message || error.message || "Unknown error"
        if (status === 500 || body?.result === false) {
          console.warn("Public profile API error, loading basic info instead:", msg)
        } else {
          console.error("Error fetching profile:", msg)
        }
        // Fallback: populate from basic-info if public-profile throws
        fetchBasicInfo()
      }
    }

    fetchProfile()
  }, [])

  // Fetch Shortlists
  useEffect(() => {
    const fetchShortlists = async () => {
      try {
        setShortlistsLoading(true)
        const token = localStorage.getItem("token")
        
        if (!token) {
          setShortlistsLoading(false)
          return
        }

        const response = await fetch("/api/proxy/member/my-shortlists", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`)
        }

        const data = await response.json()
        console.log("Shortlists API Response:", data)
        
        // API response structure: { result: true, data: [...], links: {...}, meta: {...} }
        if (data.result && data.data && Array.isArray(data.data)) {
          console.log("Setting shortlists:", data.data)
          setShortlists(data.data)
        } else if (Array.isArray(data)) {
          // Sometimes API returns array directly
          console.log("Setting shortlists (direct array):", data)
          setShortlists(data)
        } else {
          console.warn("Unexpected shortlists response structure:", data)
          setShortlists([])
        }
      } catch (err: any) {
        console.error("Error fetching shortlists:", err)
        setShortlists([])
      } finally {
        setShortlistsLoading(false)
      }
    }

    fetchShortlists()
  }, [])

  // Remove from Shortlist
  const handleRemoveShortlist = async (userId: number) => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to remove from shortlist",
          variant: "destructive",
        })
        return
      }

      const response = await fetch("/api/proxy/member/remove-from-shortlist", {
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
      console.log("Remove shortlist response:", data)

      if (data.result === true || data.status === "success" || response.ok) {
        // Remove from local state immediately
        setShortlists((prevShortlists) => 
          prevShortlists.filter((item: any) => item.user_id !== userId)
        )
        toast({
          title: "Success",
          description: "Removed from shortlist successfully",
        })
      } else {
        toast({
          title: "Error",
          description: data.message || data.error || "Failed to remove from shortlist",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Remove shortlist error:", err)
      toast({
        title: "Error",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Fetch Wallet Balance
  const fetchWalletBalance = async () => {
    try {
      setWalletLoading(true)
      const token = localStorage.getItem("token")
      
      if (!token) {
        setWalletLoading(false)
        return
      }

      const response = await fetch("/api/proxy/member/my-wallet-balance", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setWalletBalance(data)
      }
    } catch (err: any) {
      console.error("Error fetching wallet balance:", err)
    } finally {
      setWalletLoading(false)
    }
  }

  // Fetch Wallet Transactions
  const fetchWalletTransactions = async () => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) return

      const response = await fetch("/api/proxy/member/wallet", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.data && Array.isArray(data.data)) {
          setWalletTransactions(data.data)
        } else if (Array.isArray(data)) {
          setWalletTransactions(data)
        }
      }
    } catch (err: any) {
      console.error("Error fetching wallet transactions:", err)
    }
  }

  // Fetch subscription / package payment history (Razorpay, etc.) — shown as "Payment history" on Subscription tab
  const fetchPaymentHistory = async () => {
    try {
      setPaymentHistoryLoading(true)
      const token = localStorage.getItem("token")
      if (!token) return
      const response = await fetch("/api/member/package-purchase-history", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        setPaymentHistory([])
        return
      }
      const text = await response.text()
      let data: { result?: boolean; data?: any[] } = {}
      try {
        data = text ? JSON.parse(text) : {}
      } catch {
        setPaymentHistory([])
        return
      }
      if (data.result && Array.isArray(data.data)) {
        setPaymentHistory(data.data)
      } else if (Array.isArray(data.data)) {
        setPaymentHistory(data.data)
      } else {
        setPaymentHistory([])
      }
    } catch (err) {
      console.error("Error fetching payment history:", err)
      setPaymentHistory([])
    } finally {
      setPaymentHistoryLoading(false)
    }
  }

  // Fetch Withdraw History
  const fetchWithdrawHistory = async () => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) return

      const response = await fetch("/api/proxy/member/wallet-withdraw-request-history", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.data && Array.isArray(data.data)) {
          setWithdrawHistory(data.data)
        } else if (Array.isArray(data)) {
          setWithdrawHistory(data)
        }
      }
    } catch (err: any) {
      console.error("Error fetching withdraw history:", err)
    }
  }

  // Fetch My Interests (Interests Sent) — parse multiple response shapes
  const fetchMyInterests = async () => {
    try {
      setInterestsLoading(true)
      const token = localStorage.getItem("token")
      
      if (!token) {
        setInterestsLoading(false)
        return
      }

      const response = await fetch("/api/proxy/member/my-interests", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        setInterestsLoading(false)
        return
      }

      const data = await response.json().catch(() => ({}))
      const list =
        (Array.isArray(data?.data) && data.data) ||
        (Array.isArray(data?.interests) && data.interests) ||
        (Array.isArray(data?.sent) && data.sent) ||
        (Array.isArray(data?.my_interests) && data.my_interests) ||
        (Array.isArray(data) && data) ||
        []
      setMyInterests(list)
    } catch (err: any) {
      console.error("Error fetching my interests:", err)
    } finally {
      setInterestsLoading(false)
    }
  }

  // Fetch Interest Requests (Interests Received) — parse multiple response shapes
  const fetchInterestRequests = async () => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) return

      const response = await fetch("/api/proxy/member/interest-requests", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) return

      const data = await response.json().catch(() => ({}))
      const list =
        (Array.isArray(data?.data) && data.data) ||
        (Array.isArray(data?.requests) && data.requests) ||
        (Array.isArray(data?.received) && data.received) ||
        (Array.isArray(data?.interest_requests) && data.interest_requests) ||
        (Array.isArray(data) && data) ||
        []
      setInterestRequests(list)
    } catch (err: any) {
      console.error("Error fetching interest requests:", err)
    }
  }

  // Fetch Accepted Interests (My Interest — they accepted me or I accepted them)
  const fetchAcceptedInterests = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch("/api/proxy/member/accepted-interests", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) return

      const data = await response.json().catch(() => ({}))
      const list =
        (Array.isArray(data?.data) && data.data) ||
        (Array.isArray(data?.accepted) && data.accepted) ||
        (Array.isArray(data) && data) ||
        []
      setAcceptedInterests(list)
    } catch (err: any) {
      console.error("Error fetching accepted interests:", err)
    }
  }

  // Express Interest — send multiple ID keys so backend can use whichever it expects
  const handleExpressInterest = async (userId: number) => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to express interest",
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
        toast({
          title: "Success",
          description: "Interest expressed successfully",
        })
        setMyInterests((prev) => {
          const exists = prev.some((i: any) => (i.user_id ?? i.member_id ?? i.id) === userId)
          if (exists) return prev
          return [...prev, { user_id: userId, member_id: userId }]
        })
        fetchMyInterests()
      } else {
        toast({
          title: "Error",
          description: data.message || data.error || data.msg || "Failed to express interest",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Express interest error:", err)
      toast({
        title: "Error",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Accept Interest (interestId = express_interest id from request.id)
  const handleAcceptInterest = async (interestId: number | string) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to accept interest",
          variant: "destructive",
        })
        return
      }

      const response = await fetch("/api/proxy/member/interest-accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ interest_id: interestId }),
      })

      const data = await response.json().catch(() => ({}))

      if (data.result || data.status || response.ok) {
        toast({
          title: "Success",
          description: "Interest accepted. It now appears in My Interest.",
        })
        setInterestRequests((prev) => prev.filter((item: any) => String(item.id) !== String(interestId)))
        fetchInterestRequests()
        fetchAcceptedInterests()
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to accept interest",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Accept interest error:", err)
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Reject Interest (interestId = express_interest id from request.id)
  const handleRejectInterest = async (interestId: number | string) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to reject interest",
          variant: "destructive",
        })
        return
      }

      const response = await fetch("/api/proxy/member/interest-reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ interest_id: interestId }),
      })

      const data = await response.json().catch(() => ({}))

      if (data.result || data.status || response.ok) {
        toast({
          title: "Success",
          description: "Interest rejected",
        })
        setInterestRequests((prev) => prev.filter((item: any) => String(item.id) !== String(interestId)))
        fetchInterestRequests()
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to reject interest",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Reject interest error:", err)
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Uses same subscription API/data as Subscription tab — allow view if paid plan or validity days > 0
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
    if (!token) {
      toast({
        title: "Login Required",
        description: "Please login to view profile",
        variant: "destructive",
      })
      sessionStorage.setItem("redirectAfterLogin", `/profile?id=${userId}`)
      router.push("/login")
      return
    }

    const validUserId = String(userId).trim()
    if (!validUserId) {
      toast({
        title: "Error",
        description: "Invalid profile ID",
        variant: "destructive",
      })
      return
    }

    // Same logic as Subscription tab: use subscriptionData (from GET /member/subscription)
    const canViewFromSubscriptionData = (d: typeof subscriptionData) => {
      if (!d) return false
      const pkgId = d.package_id
      const pkgName = (d.package_name ?? "").toString().toLowerCase().trim()
      const validityDays = d.validity_days_remaining
      const isPaidByName = ["pre", "gold", "silver", "premium", "paid"].some((s) => pkgName.includes(s))
      if (pkgId != null && pkgId !== 1) return true
      if (isPaidByName || (validityDays != null && validityDays > 0)) return true
      return false
    }

    if (canViewFromSubscriptionData(subscriptionData)) {
      router.push(`/profile?id=${validUserId}`)
      return
    }

    // Fallback: localStorage (membership 2 or package_id !== 1)
    const userData = localStorage.getItem("user")
    if (userData) {
      try {
        const userObj = JSON.parse(userData)
        const pkgId = userObj?.package_id ?? userObj?.package?.package_id
        if (pkgId != null && pkgId !== 1) {
          router.push(`/profile?id=${validUserId}`)
          return
        }
        if (Number(userObj?.membership) === 2) {
          router.push(`/profile?id=${validUserId}`)
          return
        }
      } catch {
        //
      }
    }

    // Subscription not loaded or shows free: fetch same API as Subscription tab
    try {
      const response = await axios.get("/api/member/subscription", {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      })
      const data = response?.data
      if (data?.result && data?.data) {
        const d = data.data
        if (canViewFromSubscriptionData({
          package_id: d.package_id != null ? Number(d.package_id) : undefined,
          package_name: d.package_name ?? undefined,
          validity_days_remaining: d.validity_days_remaining != null ? Number(d.validity_days_remaining) : undefined,
        })) {
          router.push(`/profile?id=${validUserId}`)
          return
        }
      }
    } catch {
      // On error, open profile (don't block premium users)
      router.push(`/profile?id=${validUserId}`)
      return
    }

    toast({
      title: "Premium Required",
      description: "Please upgrade to a premium plan to view full profiles",
      variant: "destructive",
    })
    sessionStorage.setItem("redirectAfterSubscription", `/profile?id=${validUserId}`)
    router.push("/subscription")
  }

  // Fetch Hobbies
  const fetchHobbies = async () => {
    try {
      setHobbiesLoading(true)
      const token = localStorage.getItem("token")
      
      if (!token) {
        setHobbies(publicHobbyOptions)
        setHobbiesLoading(false)
        return
      }

      const response = await fetch("/api/proxy/member/hobbies-interests", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("Hobbies API Response:", data)
        const normalizeHobbyName = (item: any) =>
          typeof item === "string" ? item : item?.name || item?.hobby || item?.title || ""
        const normalizeHobbyList = (list: any[]) =>
          list.map((item) => normalizeHobbyName(item)).filter((name) => name)
        
        // API might return array of hobbies or object with hobbies array
        let apiHobbies: string[] = []
        if (Array.isArray(data)) {
          apiHobbies = normalizeHobbyList(data)
        } else if (data.data && Array.isArray(data.data)) {
          apiHobbies = normalizeHobbyList(data.data)
        } else if (data.hobbies && Array.isArray(data.hobbies)) {
          apiHobbies = normalizeHobbyList(data.hobbies)
        }
        const mergedHobbies = Array.from(new Set([...publicHobbyOptions, ...apiHobbies]))
        setHobbies(mergedHobbies)
        
        // If user has selected hobbies, set them
        if (data.selected_hobbies && Array.isArray(data.selected_hobbies)) {
          setSelectedHobbies(data.selected_hobbies)
          setProfileData((prev: any) => ({ ...prev, hobbies: data.selected_hobbies.join(", ") }))
        } else if (data.user_hobbies && Array.isArray(data.user_hobbies)) {
          setSelectedHobbies(data.user_hobbies)
          setProfileData((prev: any) => ({ ...prev, hobbies: data.user_hobbies.join(", ") }))
        }
      }
    } catch (err: any) {
      console.error("Error fetching hobbies:", err)
      setHobbies(publicHobbyOptions)
    } finally {
      setHobbiesLoading(false)
    }
  }

  // When public hobby options load from API, use only API list for dropdown
  useEffect(() => {
    if (publicHobbyOptions.length > 0) {
      setHobbies(publicHobbyOptions)
    }
  }, [publicHobbyOptions])

  // When entering edit mode, ensure hobbies list is loaded and selectedHobbies synced from profile
  useEffect(() => {
    if (!isEditing) return
    const fromProfile = (profileData.hobbies || "")
      .split(",")
      .map((h: string) => h.trim())
      .filter(Boolean)
    if (fromProfile.length > 0) setSelectedHobbies((prev) => (prev.length ? prev : fromProfile))
    if (hobbies.length === 0 && !hobbiesLoading) {
      setHobbiesLoading(true)
      spiritualBackgroundApi
        .getHobbyOptions()
        .then((list) => {
          if (list.length > 0) {
            setHobbies(list)
            setPublicHobbyOptions(list)
          }
        })
        .finally(() => setHobbiesLoading(false))
    }
  }, [isEditing])

  // Update Hobbies
  const handleUpdateHobbies = async (hobbiesList: string[]) => {
    try {
      const token = localStorage.getItem("token")
      const userData = localStorage.getItem("user")
      
      if (!token || !userData) {
        toast({
          title: "Login Required",
          description: "Please login to update hobbies",
          variant: "destructive",
        })
        return
      }

      const user = JSON.parse(userData)
      const userId = user?.id

      const response = await fetch("/api/proxy/member/hobbies/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: userId,
          hobbies: hobbiesList,
        }),
      })

      const data = await response.json()
      console.log("Update hobbies response:", data)

      if (data.result === true || data.status === "success" || response.ok) {
        setSelectedHobbies(hobbiesList)
        setProfileData((prev: any) => ({ ...prev, hobbies: hobbiesList.join(", ") }))
        toast({
          title: "Success",
          description: "Hobbies updated successfully",
        })
      } else {
        toast({
          title: "Error",
          description: data.message || data.error || "Failed to update hobbies",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Update hobbies error:", err)
      toast({
        title: "Error",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Fetch Basic Info
  const fetchBasicInfo = async () => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) return

      const response = await axios.get("/api/member/basic-info", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        validateStatus: (status) => status < 500,
      })

      const data = response?.data
      console.log("Basic Info API Response:", data)

      if (response.status >= 400 || !data || data.result === false || !data?.data) {
        const msg = data?.message || (response.status >= 400 ? `Request failed (${response.status})` : "No data")
        console.warn("Basic info API error:", msg)
        toast({
          title: "Couldn't load profile",
          description: "Please try again or refresh the page. If this continues, the server may be temporarily unavailable.",
          variant: "destructive",
        })
        return
      }

      if (data?.data) {
        const basic = data.data
        // Helper: extract string from field that may be object {id, name} or plain string
        const extractStr = (val: any): string => {
          if (val == null && val !== 0) return ""
          if (typeof val === "string") return val.trim()
          if (typeof val === "object") return String(val?.name ?? val?.label ?? val?.title ?? val?.value ?? "").trim()
          return String(val)
        }
        const safeOnBehalfName = (val: any): string => extractStr(val)
        const safeOnBehalfId = (val: any): string =>
          val != null && typeof val === "object" && "id" in val ? String(val.id) : val != null && typeof val === "object" && "value" in val ? String(val.value) : ""
        setProfileData((prev: any) => {
          const religionStr = extractStr(basic.religion) || prev.religion
          const casteStr = extractStr(basic.caste) || prev.caste
          const subCasteStr = extractStr(basic.sub_caste || basic.subcaste) || prev.subCaste
          const gotraStr = extractStr(basic.gotra) || prev.gotra
          const nadiStr = extractStr(basic.nadi) || prev.nadi
          const maritalStr = extractStr(basic.maritial_status || basic.marital_status) || prev.maritalStatus
          const heightStr = extractStr(basic.height)
          const weightStr = extractStr(basic.weight)
          const heightForSelect = toHeightOptionValue(basic.height ?? heightStr)
          const weightForSelect = toWeightOptionValue(basic.weight ?? weightStr)
          const heightOptions = publicHeightOptions.length ? publicHeightOptions.map((h: { name: string }) => h.name) : HEIGHT_OPTIONS
          const weightOptions = publicWeightOptions.length ? publicWeightOptions.map((w: { name: string }) => w.name) : WEIGHT_OPTIONS
          const normalizedHeight = heightForSelect || heightStr ? normalizeOtherOption(heightForSelect || heightStr, heightOptions) : { selected: prev.height, other: prev.heightOther }
          const normalizedWeight = weightForSelect || weightStr ? normalizeOtherOption(weightForSelect || weightStr, weightOptions) : { selected: prev.weight, other: prev.weightOther }

          const normalizedCaste = normalizeCaste(casteStr)
          const normalizedSubCaste = normalizeSubCaste(normalizedCaste.caste, subCasteStr)
          const normalizedReligion = normalizeOtherOption(religionStr, RELIGIONS)
          const normalizedGotra = normalizeOtherOption(gotraStr, GOTRAS)
          const normalizedNadi = normalizeOtherOption(nadiStr, NADIS)
          const normalizedMaritalStatus = normalizeMaritalStatus(maritalStr)
          const basicMemberId = basic?.id ?? basic?.member_id ?? basic?.user_id
          return {
          ...prev,
          memberId: basicMemberId != null ? Number(basicMemberId) : prev.memberId,
          firstName: basic.firs_name || basic.first_name || prev.firstName,
          lastName: basic.last_name || prev.lastName,
          phone: basic.phone || basic.mobile || prev.phone,
          religion: normalizedReligion.selected || prev.religion,
          religionOther: normalizedReligion.other || prev.religionOther,
          caste: normalizedCaste.caste,
          casteOther: normalizedCaste.casteOther || prev.casteOther,
          subCaste: normalizedSubCaste.subCaste || prev.subCaste,
          subCasteOther: normalizedSubCaste.subCasteOther || prev.subCasteOther,
          gotra: normalizedGotra.selected || prev.gotra,
          gotraOther: normalizedGotra.other || prev.gotraOther,
          nadi: normalizedNadi.selected || prev.nadi,
          nadiOther: normalizedNadi.other || prev.nadiOther,
          maritalStatus: normalizedMaritalStatus.maritalStatus || prev.maritalStatus,
          maritalStatusOther:
            normalizedMaritalStatus.maritalStatus === "Other"
              ? normalizedMaritalStatus.maritalStatusOther || prev.maritalStatusOther
              : "",
          dateOfBirth: basic.date_of_birth || prev.dateOfBirth,
          age: (basic.age && Number(basic.age) > 0)
            ? String(basic.age)
            : calculateAge(basic.date_of_birth || prev.dateOfBirth) || prev.age,
          gender:
            normalizeGender(
              basic.gender ?? basic.gender_id ?? basic.gender_text ?? basic.gender_name ?? prev.gender
            ) || prev.gender,
          onbehalf: safeOnBehalfName(basic.onbehalf) || basic.onbehalf_name || prev.onbehalf,
          onbehalfId: String(safeOnBehalfId(basic.onbehalf) || basic.onbehalf_id || basic.on_behalf || prev.onbehalfId || ""),
          profession: basic.occupation || prev.profession,
          photo: basic.photo || prev.photo,
          idCode: basic.code || prev.idCode,
          children: basic.no_of_children || basic.children || prev.children || 0,
          height: normalizedHeight.selected || prev.height,
          heightOther: normalizedHeight.other || prev.heightOther,
          weight: normalizedWeight.selected || prev.weight,
          weightOther: normalizedWeight.other || prev.weightOther,
          hobbies: (() => {
            const h = basic.hobbies ?? basic.hobbies_text ?? prev.hobbies
            if (Array.isArray(h)) return h.map((x: any) => String(x?.name ?? x).trim()).filter(Boolean).join(", ")
            return h != null ? String(h).trim() : prev.hobbies
          })(),
        }
      })
      // Sync selectedHobbies from profile when we get hobbies from basic-info
      const basicHobbies = data.data?.hobbies ?? data.data?.hobbies_text
      if (basicHobbies) {
        const arr = Array.isArray(basicHobbies) ? basicHobbies.map((h: any) => String(h?.name ?? h).trim()).filter(Boolean) : String(basicHobbies).split(",").map((h: string) => h.trim()).filter(Boolean)
        if (arr.length > 0) setSelectedHobbies(arr)
      }
      }
    } catch (err: any) {
      const status = err.response?.status
      const msg = err.response?.data?.message || err.message || "Request failed"
      console.warn("Error fetching basic info:", status ? `(${status}) ${msg}` : msg)
      toast({
        title: "Couldn't load profile",
        description: "Please try again or refresh the page. If this continues, the server may be temporarily unavailable.",
        variant: "destructive",
      })
    }
  }

  // Fetch subscription / plan (current plan, validity, remaining limits)
  const fetchSubscription = async () => {
    const token = localStorage.getItem("token")
    if (!token) return
    try {
      setSubscriptionLoading(true)
      const response = await axios.get("/api/member/subscription", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      })
      const data = response.data
      if (data?.result && data?.data) {
        const d = data.data
        setSubscriptionData({
          package_id: d.package_id != null ? Number(d.package_id) : undefined,
          package_name: d.package_name ?? undefined,
          validity_end: d.validity_end ?? null,
          validity_days_remaining: d.validity_days_remaining != null ? Number(d.validity_days_remaining) : null,
          express_interest_limit: d.express_interest_limit != null ? Number(d.express_interest_limit) : undefined,
          express_interest_used: d.express_interest_used != null ? Number(d.express_interest_used) : undefined,
          remaining_interest: d.remaining_interest != null ? Number(d.remaining_interest) : undefined,
          photo_gallery_limit: d.photo_gallery_limit != null ? Number(d.photo_gallery_limit) : undefined,
          photo_gallery_used: d.photo_gallery_used != null ? Number(d.photo_gallery_used) : undefined,
          profile_viewers_limit: d.profile_viewers_limit != null ? Number(d.profile_viewers_limit) : undefined,
          profile_viewers_used: d.profile_viewers_used != null ? Number(d.profile_viewers_used) : undefined,
          contact_view_limit: d.contact_view_limit != null ? Number(d.contact_view_limit) : undefined,
          remaining_contact_view: d.remaining_contact_view != null ? Number(d.remaining_contact_view) : undefined,
          gallery_image_view_limit: d.gallery_image_view_limit != null ? Number(d.gallery_image_view_limit) : undefined,
          remaining_gallery_image_view: d.remaining_gallery_image_view != null ? Number(d.remaining_gallery_image_view) : undefined,
        })
        if (d.package_id != null) setCurrentPackageId(Number(d.package_id) || 1)
      }
    } catch (err: any) {
      console.warn("Error fetching subscription:", err?.response?.data || err?.message)
      setSubscriptionData(null)
    } finally {
      setSubscriptionLoading(false)
    }
  }

  // Fetch Spiritual Background
  const fetchSpiritualBackground = async () => {
    // "0" from the API means "not selected" – treat it as empty string
    const toIdString = (value: any) => {
      if (value === null || value === undefined || value === "" || value === 0 || value === "0") return ""
      return String(value)
    }
    try {
      setSpiritualLoading(true)
      const response = await spiritualBackgroundApi.getSpritualBackground()
      if (response?.data) {
        setSpiritualData({
          religion_id: toIdString(response.data.religion_id),
          caste_id: toIdString(response.data.caste_id),
          sub_caste_id: toIdString(response.data.sub_caste_id),
          gotra_id: toIdString(response.data.gotra_id),
          nadi_id: toIdString(response.data.nadi_id),
          ethnicity: response.data.ethnicity || "",
          personal_value: response.data.personal_value || "",
          family_value_id: toIdString(response.data.family_value_id),
          community_value: response.data.community_value || "",
        })
      }
    } catch (error) {
      console.error("Error fetching spiritual background:", error)
    } finally {
      setSpiritualLoading(false)
    }
  }

  const handleSaveSpiritualBackground = async () => {
    const toIdNumber = (value: any) => (value === null || value === undefined || value === "" ? "" : Number(value))
    try {
      setSpiritualSaving(true)
      const payload = {
        ...spiritualData,
        religion_id: toIdNumber(spiritualData.religion_id),
        caste_id: toIdNumber(spiritualData.caste_id),
        sub_caste_id: toIdNumber(spiritualData.sub_caste_id),
        gotra_id: toIdNumber(spiritualData.gotra_id),
        nadi_id: toIdNumber(spiritualData.nadi_id),
        family_value_id: toIdNumber(spiritualData.family_value_id),
        ethnicity: spiritualData.ethnicity?.trim?.() || "",
        personal_value: spiritualData.personal_value?.trim?.() || "",
        community_value: spiritualData.community_value?.trim?.() || "",
      }
      await spiritualBackgroundApi.updateSpiritualBackground(payload)
      toast({
        title: "Success",
        description: "Spiritual background updated successfully",
      })
      await fetchSpiritualBackground()
      return true
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update spiritual background",
        variant: "destructive",
      })
      return false
    } finally {
      setSpiritualSaving(false)
    }
  }

  useEffect(() => {
    const fetchReligions = async () => {
      try {
        const list = await spiritualBackgroundApi.getReligions()
        if (Array.isArray(list) && list.length > 0) {
          setSpiritualReligions(list)
        } else {
          setSpiritualReligions([
            { id: 1, name: "Hindu" },
            { id: 2, name: "Muslim" },
            { id: 3, name: "Christian" },
            { id: 4, name: "Sikh" },
            { id: 5, name: "Buddhist" },
            { id: 6, name: "Jain" },
            { id: 7, name: "Parsi" },
            { id: 8, name: "Jewish" },
            { id: 9, name: "Other" },
          ])
        }
      } catch {
        setSpiritualReligions([
          { id: 1, name: "Hindu" },
          { id: 2, name: "Muslim" },
          { id: 3, name: "Christian" },
          { id: 4, name: "Sikh" },
          { id: 5, name: "Buddhist" },
          { id: 6, name: "Jain" },
          { id: 7, name: "Parsi" },
          { id: 8, name: "Jewish" },
          { id: 9, name: "Other" },
        ])
      }
    }
    fetchReligions()
  }, [])

  useEffect(() => {
    const fetchCastes = async () => {
      if (!spiritualData.religion_id) {
        setSpiritualCastes([])
        setSpiritualSubCastes([])
        setSpiritualGotras([])
        setSpiritualNadis([])
        return
      }

      try {
        const list = await spiritualBackgroundApi.getCastes(spiritualData.religion_id)
        setSpiritualCastes(Array.isArray(list) ? list : [])
        // NOTE: Do NOT clear subCastes/gotras/nadis here.
        // On initial load both religion_id and caste_id are set together;
        // the caste_id useEffect handles fetching those lists.
        // When the user changes religion the onValueChange handler sets caste_id to ''
        // which drives the caste_id useEffect to clear those lists.
      } catch (error) {
        console.error("Error fetching castes:", error)
      }
    }

    fetchCastes()
  }, [spiritualData.religion_id])

  useEffect(() => {
    const fetchSubCastesAndRelated = async () => {
      if (!spiritualData.caste_id) {
        setSpiritualSubCastes([])
        setSpiritualGotras([])
        setSpiritualNadis([])
        return
      }

      try {
        const [subCastesRes, gotrasRes, nadisRes] = await Promise.all([
          spiritualBackgroundApi.getSubCastes(spiritualData.caste_id),
          spiritualBackgroundApi.getGotras(spiritualData.caste_id),
          spiritualBackgroundApi.getNadis(spiritualData.caste_id),
        ])

        setSpiritualSubCastes(Array.isArray(subCastesRes) ? subCastesRes : [])
        if (gotrasRes?.data && Array.isArray(gotrasRes.data)) {
          setSpiritualGotras(gotrasRes.data)
        } else if (Array.isArray(gotrasRes)) {
          setSpiritualGotras(gotrasRes)
        }
        if (nadisRes?.data && Array.isArray(nadisRes.data)) {
          setSpiritualNadis(nadisRes.data)
        } else if (Array.isArray(nadisRes)) {
          setSpiritualNadis(nadisRes)
        }
      } catch (error) {
        console.error("Error fetching sub-castes, gotras, nadis:", error)
      }
    }

    fetchSubCastesAndRelated()
  }, [spiritualData.caste_id])

  // Sync Spiritual Background (IDs) into Basic Info (names) for display when profile has no religion/caste
  useEffect(() => {
    if (spiritualLoading || !spiritualData.religion_id) return
    const religionName = spiritualReligions.find((r: any) => String(r.id) === String(spiritualData.religion_id))?.name
    const casteName = spiritualCastes.find((c: any) => String(c.id) === String(spiritualData.caste_id))?.name
    const subCasteName = spiritualSubCastes.find((s: any) => String(s.id) === String(spiritualData.sub_caste_id))?.name
    const gotraName = spiritualGotras.find((g: any) => String(g.id) === String(spiritualData.gotra_id))?.name
    const nadiName = spiritualNadis.find((n: any) => String(n.id) === String(spiritualData.nadi_id))?.name
    if (!religionName && !casteName) return
    setProfileData((prev: any) => {
      const updates: any = {}
      if (religionName && !prev.religion) {
        updates.religion = RELIGIONS.includes(religionName) ? religionName : "Other"
        updates.religionOther = RELIGIONS.includes(religionName) ? "" : religionName
      }
      if (casteName && !prev.caste) {
        updates.caste = CASTES.includes(casteName) ? casteName : "Other"
        updates.casteOther = CASTES.includes(casteName) ? "" : casteName
      }
      if (subCasteName && !prev.subCaste) {
        const casteForSub = updates.caste ?? prev.caste ?? casteName ?? ""
        const subOpts = CASTE_SUBCASTE_MAP[casteForSub] || []
        updates.subCaste = subOpts.includes(subCasteName) ? subCasteName : "Other"
        updates.subCasteOther = subOpts.includes(subCasteName) ? "" : subCasteName
      }
      if (gotraName && !prev.gotra) {
        updates.gotra = GOTRAS.includes(gotraName) ? gotraName : "Other"
        updates.gotraOther = GOTRAS.includes(gotraName) ? "" : gotraName
      }
      if (nadiName && !prev.nadi) {
        updates.nadi = NADIS.includes(nadiName) ? nadiName : "Other"
        updates.nadiOther = NADIS.includes(nadiName) ? "" : nadiName
      }
      if (Object.keys(updates).length === 0) return prev
      return { ...prev, ...updates }
    })
  }, [spiritualLoading, spiritualData.religion_id, spiritualData.caste_id, spiritualData.sub_caste_id, spiritualData.gotra_id, spiritualData.nadi_id, spiritualReligions, spiritualCastes, spiritualSubCastes, spiritualGotras, spiritualNadis])

  // Update Basic Info
  const handleUpdateBasicInfo = async (): Promise<boolean> => {
    try {
      const token = localStorage.getItem("token")
      const userData = localStorage.getItem("user")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to update basic info",
          variant: "destructive",
        })
        return false
      }
      // Resolve member id: from profile (API), then session user, then localStorage
      let memberId: number | undefined
      if (profileData?.memberId != null && Number.isFinite(Number(profileData.memberId))) {
        memberId = Number(profileData.memberId)
      }
      if (memberId == null && sessionUser?.id != null) memberId = Number(sessionUser.id)
      if (memberId == null && sessionUser?.member_id != null) memberId = Number(sessionUser.member_id)
      if (memberId == null && userData) {
        try {
          const user = JSON.parse(userData)
          const id = user?.id ?? user?.member_id
          if (id != null) memberId = Number(id)
        } catch {
          // ignore
        }
      }
      if (memberId == null || !Number.isFinite(memberId)) {
        toast({
          title: "Cannot update profile",
          description: "User/Member ID not found. Please log out and log in again.",
          variant: "destructive",
        })
        return false
      }

      const religionName =
        profileData.religion === "Other" ? profileData.religionOther.trim() : profileData.religion
      const casteName =
        profileData.caste === "Other" ? profileData.casteOther.trim() : profileData.caste
      const subCasteName =
        profileData.subCaste === "Other" ? profileData.subCasteOther.trim() : profileData.subCaste
      const gotraName =
        profileData.gotra === "Other" ? profileData.gotraOther.trim() : profileData.gotra
      const nadiName =
        profileData.nadi === "Other" ? profileData.nadiOther.trim() : profileData.nadi
      const maritalStatusName =
        profileData.maritalStatus === "Other"
          ? profileData.maritalStatusOther.trim() || "Other"
          : profileData.maritalStatus
      const religionId = religionName && publicReligions.length > 0
        ? publicReligions.find((r) => r.name === religionName)?.id
        : undefined
      const casteId = casteName && publicCastes.length > 0
        ? publicCastes.find((c) => c.name === casteName)?.id
        : undefined
      const subCasteId = subCasteName && publicSubCastes.length > 0
        ? publicSubCastes.find((s) => s.name === subCasteName)?.id
        : undefined
      const gotraId = gotraName && publicGotras.length > 0
        ? publicGotras.find((g) => g.name === gotraName)?.id
        : undefined
      const nadiId = nadiName && publicNadis.length > 0
        ? publicNadis.find((n) => n.name === nadiName)?.id
        : undefined
      const maritalStatusId = maritalStatusName && publicMaritalStatuses.length > 0
        ? publicMaritalStatuses.find((m) => m.name === maritalStatusName)?.id
        : undefined
      const genderApiValue = getGenderApiValue(profileData.gender)
      const genderLabel = normalizeGender(profileData.gender)
      const onBehalfRaw = profileData.onbehalfId || profileData.onbehalf
      const onBehalfNumeric = Number(onBehalfRaw)
      const onBehalfValue =
        Number.isFinite(onBehalfNumeric) && onBehalfNumeric > 0 ? onBehalfNumeric : undefined
      const childrenNumeric = Number(profileData.children ?? 0)
      const childrenValue = Number.isFinite(childrenNumeric) ? childrenNumeric : 0
      const heightName =
        profileData.height === "Other" ? profileData.heightOther.trim() || profileData.height : profileData.height
      const weightName =
        profileData.weight === "Other" ? profileData.weightOther.trim() || profileData.weight : profileData.weight
      const heightId = heightName && publicHeightOptions.length > 0
        ? publicHeightOptions.find((h) => h.name === heightName)?.id
        : undefined
      const weightId = weightName && publicWeightOptions.length > 0
        ? publicWeightOptions.find((w) => w.name === weightName)?.id
        : undefined

      if (!genderApiValue) {
        toast({
          title: "Validation Error",
          description: "Please select a valid gender",
          variant: "destructive",
        })
        return false
      }

      if (!onBehalfValue) {
        toast({
          title: "Validation Error",
          description: "Please select On Behalf",
          variant: "destructive",
        })
        return false
      }

      const payload: Record<string, any> = {
        member_id: memberId,
        user_id: memberId,
        first_name: profileData.firstName,
        firs_name: profileData.firstName,
        last_name: profileData.lastName,
        phone: profileData.phone,
        gender: genderApiValue,
        gender_text: genderLabel,
        date_of_birth: profileData.dateOfBirth,
        religion_id: religionId,
        caste_id: casteId,
        sub_caste_id: subCasteId,
        gotra_id: gotraId,
        nadi_id: nadiId,
        marital_status_id: maritalStatusId,
        maritial_status_id: maritalStatusId,
        religion: religionName,
        caste: casteName,
        sub_caste: subCasteName,
        gotra: gotraName,
        nadi: nadiName,
        marital_status: maritalStatusName,
        maritial_status: maritalStatusName,
        children: childrenValue,
        no_of_children: childrenValue,
        on_behalf: onBehalfValue,
        height: heightName ?? "",
        weight: weightName ?? "",
      }
      if (heightId != null && Number.isFinite(Number(heightId))) payload.height_id = Number(heightId)
      if (weightId != null && Number.isFinite(Number(weightId))) payload.weight_id = Number(weightId)

      console.log("[BasicInfo] Sending payload:", JSON.stringify(payload, null, 2))

      const response = await axios.post("/api/member/basic-info/update", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      })

      const data = response.data
      console.log("Update basic info response:", data)

      const isUnverified =
        data?.status === "un_verified" ||
        (typeof data?.message === "string" && data.message.toLowerCase().includes("email") && data.message.toLowerCase().includes("verif"))

      if (isUnverified) {
        toast({
          title: "Email not verified",
          description: "Please verify your email to save profile changes. Check your inbox for the verification link.",
          variant: "destructive",
        })
        return false
      }

      const isMemberNotFound =
        typeof data?.message === "string" &&
        data.message.toLowerCase().includes("member") &&
        data.message.toLowerCase().includes("not found")
      if (isMemberNotFound) {
        toast({
          title: "Profile update failed",
          description: "Member record not found. Please log out and log in again, then try saving.",
          variant: "destructive",
        })
        return false
      }

      const isSuccess =
        typeof data?.result === "boolean"
          ? data.result
          : typeof data?.status === "boolean"
            ? data.status
            : typeof data?.status === "string"
              ? data.status.toLowerCase() === "success"
              : true

      if (isSuccess) {
        toast({
          title: "Success",
          description: "Basic information updated successfully",
        })
        await fetchBasicInfo() // Refresh data
        return true
      } else {
        const validationErrors = data?.errors
        const validationMessage =
          validationErrors && typeof validationErrors === "object"
            ? Object.values(validationErrors).flat().filter(Boolean).join(" | ")
            : ""
        toast({
          title: "Error",
          description: validationMessage || data.message || data.error || "Failed to update basic info",
          variant: "destructive",
        })
        return false
      }
    } catch (err: any) {
      const status = err?.response?.status
      const errData = err?.response?.data
      const serverMessage = typeof errData?.message === "string" ? errData.message : ""
      console.error("[BasicInfo] Update error:", status, errData)

      // 401 = Unauthorized (token expired or invalid) — prompt re-login
      if (status === 401) {
        toast({
          title: "Session expired",
          description: "Please log in again to update your profile.",
          variant: "destructive",
        })
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        sessionStorage.setItem("redirectAfterLogin", "/my-account")
        router.push("/login")
        return false
      }

      // 502 = API server not reachable (Laravel backend not running)
      if (status === 502) {
        toast({
          title: "API server not running",
          description: "Start the backend: in the admin folder run php artisan serve or double‑click start-server.bat, then try again.",
          variant: "destructive",
        })
        return false
      }

      // User-friendly message for backend 500 / "on null" (auth or server bug)
      if (status === 500 && (serverMessage.includes("on null") || serverMessage.includes("null"))) {
        toast({
          title: "Profile update failed",
          description: "Please try logging out and logging in again. If the problem continues, contact support.",
          variant: "destructive",
        })
        return false
      }
      // "Member record not found" — backend could not find member (e.g. wrong/missing id or token)
      if (
        (status === 500 || status === 404) &&
        (serverMessage.toLowerCase().includes("member") && serverMessage.toLowerCase().includes("not found"))
      ) {
        toast({
          title: "Profile update failed",
          description: "Member record not found. Please log out and log in again, then try saving.",
          variant: "destructive",
        })
        return false
      }

      // Flatten validation errors to a single string (never pass object to toast)
      const toMessage = (val: unknown): string => {
        if (val == null) return ""
        if (typeof val === "string") return val
        if (Array.isArray(val)) return val.filter(Boolean).join(" | ")
        if (typeof val === "object")
          return Object.values(val)
            .flat()
            .filter(Boolean)
            .join(" | ")
        return String(val)
      }

      const validationErrors = errData?.errors ?? errData?.data?.errors
      const messageObj = errData?.message
      let validationMessage = ""
      if (validationErrors && typeof validationErrors === "object") {
        validationMessage = toMessage(validationErrors)
      }
      if (!validationMessage && messageObj != null && typeof messageObj === "object") {
        validationMessage = toMessage(messageObj)
      }
      if (!validationMessage && typeof messageObj === "string") {
        validationMessage = messageObj
      }

      const errorMessage =
        validationMessage ||
        (typeof errData?.error === "string" ? errData.error : toMessage(errData?.error)) ||
        (errData && Object.keys(errData).length > 0 ? JSON.stringify(errData) : "") ||
        (status === 422
          ? "Validation failed. Please check required fields (e.g. Name, Gender, On Behalf, Date of Birth, Religion, Marital Status)."
          : "") ||
        (err?.request
          ? "Network error: Unable to reach API server. Please check internet/CORS/server availability."
          : err?.message) ||
        "Something went wrong. Please try again."

      toast({
        title: status === 422 ? "Validation Error" : status === 500 ? "Server Error" : `Error (${status ?? "?"})`,
        description: typeof errorMessage === "string" ? errorMessage : toMessage(errorMessage),
        variant: "destructive",
      })
      return false
    }
  }

  // Fetch wallet, interests, subscription, and profile data
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      fetchWalletBalance()
      fetchWalletTransactions()
      fetchWithdrawHistory()
      fetchMyInterests()
      fetchInterestRequests()
      fetchAcceptedInterests()
      fetchHobbies()
      fetchBasicInfo()
      fetchSpiritualBackground()
      fetchIntroduction()
      fetchSubscription()
    }
  }, [])

  // Refetch interests when user opens Activity tab so lists are fresh (sender + receiver + accepted)
  useEffect(() => {
    if (activeTab !== "activity") return
    const token = localStorage.getItem("token")
    if (token) {
      fetchMyInterests()
      fetchInterestRequests()
      fetchAcceptedInterests()
    }
  }, [activeTab])

  // Refetch subscription and payment history when user opens Subscription tab
  useEffect(() => {
    if (activeTab !== "subscription") return
    const token = localStorage.getItem("token")
    if (token) {
      fetchSubscription()
      fetchPaymentHistory()
    }
  }, [activeTab])

  // Refetch subscription when page becomes visible (e.g. user returns from profile after viewing contact / sending interest) so remaining limits update
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && localStorage.getItem("token")) {
        fetchSubscription()
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange)
    return () => document.removeEventListener("visibilitychange", onVisibilityChange)
  }, [])

  // Fetch Introduction
  const fetchIntroduction = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch("/api/proxy/member/introduction", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }

      const data = await response.json()
      if (data?.result && data?.data) {
        setProfileData((prev: any) => ({
          ...prev,
          introduction: data.data.introduction || "",
        }))
      }
    } catch (err: any) {
      console.error("Error fetching introduction:", err)
    }
  }

  // Update Introduction
  const handleUpdateIntroduction = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to update introduction",
          variant: "destructive",
        })
        return
      }

      const response = await fetch("/api/proxy/member/introduction-update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          introduction: profileData.introduction || "",
        }),
      })

      const data = await response.json()
      if (data?.result === true || data?.status === "success" || response.ok) {
        toast({
          title: "Success",
          description: "Introduction updated successfully",
        })
      } else {
        toast({
          title: "Error",
          description: data?.message || data?.error || "Failed to update introduction",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Update introduction error:", err)
      toast({
        title: "Error",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleSave = async () => {
    if (profileSaving) return
    try {
      setProfileSaving(true)
      // Update basic info
      const basicInfoUpdated = await handleUpdateBasicInfo()
      if (!basicInfoUpdated) {
        return
      }

      // Update hobbies if changed
      if (selectedHobbies.length > 0) {
        await handleUpdateHobbies(selectedHobbies)
      } else if (profileData.hobbies) {
        // If hobbies are entered as comma-separated string, convert to array
        const hobbiesArray = profileData.hobbies.split(",").map((h: string) => h.trim()).filter((h: string) => h.length > 0)
        if (hobbiesArray.length > 0) {
          await handleUpdateHobbies(hobbiesArray)
        }
      }

      // Update introduction
      await handleUpdateIntroduction()

      setIsEditing(false)
      toast({
        title: "Success",
        description: "Profile updated successfully",
      })
    } catch (error) {
      console.error("Error saving profile:", error)
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      })
    } finally {
      setProfileSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setProfileData((prev: any) => ({ ...prev, [field]: value }))
  }

  // Handle photo upload
  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Image size should be less than 5MB",
        variant: "destructive",
      })
      return
    }

    setPhotoLoading(true)
    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64String = e.target?.result as string
        
        // Update local state immediately to show preview
        setProfileData((prev: any) => ({ ...prev, photo: base64String }))

        // Send to API
        const token = localStorage.getItem("token")
        if (!token) {
          toast({
            title: "Login Required",
            description: "Please login to update photo",
            variant: "destructive",
          })
          return
        }

        try {
          // Try multipart form upload first
          const formData = new FormData()
          formData.append("photo", file)

          const response = await fetch("/api/proxy/member/photo/update", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          })

          const data = await response.json()
          const isNotFound = response.status === 404 || data.message?.includes("could not be found")
          if (!isNotFound) console.log("Photo upload response:", data)

          if (data.result === true || data.status === "success" || (response.ok && !isNotFound)) {
            toast({
              title: "Success",
              description: "Profile photo updated successfully",
            })
          } else if (isNotFound) {
            toast({
              title: "Photo updated locally",
              description: "Photo preview is updated. Server sync will work once the backend adds a photo upload route.",
            })
          } else {
            toast({
              title: "Error",
              description: data.message || data.error || "Failed to update photo",
              variant: "destructive",
            })
          }
        } catch {
          // Silently fail — photo is still shown as preview locally
          toast({
            title: "Photo updated locally",
            description: "Photo preview updated. Server sync will be available soon.",
          })
        }
      }
      reader.readAsDataURL(file)
    } catch (err: any) {
      console.error("Photo upload error:", err)
      toast({
        title: "Error",
        description: err.message || "Failed to upload photo",
        variant: "destructive",
      })
    } finally {
      setPhotoLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg font-semibold text-gray-600">Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header Section */}
      <section className="pt-20 pb-8 px-4 md:px-6 bg-gradient-to-r from-blue-500 to-purple-500">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">My Account</h1>
            <p className="text-xl text-blue-100">Manage your profile and account settings</p>
          </div>
        </div>
      </section>

      {/* Account Content */}
      <section className="py-12 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <div className="relative inline-block">
                      <Image
                        src={profileData.photo || "/placeholder-user.jpg"}
                        alt="Profile"
                        width={120}
                        height={120}
                        className="rounded-full mx-auto mb-4 object-cover"
                      />
                      <Button 
                        size="sm" 
                        className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={photoLoading}
                      >
                        {photoLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Camera className="w-4 h-4" />
                        )}
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </div>
                      <p>{profileData.idCode}</p>
                    <h3 className="font-semibold text-lg flex items-center justify-center gap-2">
                     
                      {profileData.firstName} {profileData.lastName}
                      {accountStats.isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
                    </h3>
                    <p className="text-gray-600 text-sm">{profileData.profession}</p>
                    {(subscriptionData?.package_id && subscriptionData.package_id !== 1) || (!subscriptionData && accountStats.isPremium) ? (
                      <Badge className="mt-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
                        Premium Member
                      </Badge>
                    ) : subscriptionData?.package_id === 1 ? (
                      <Badge className="mt-2 bg-gray-500 text-white">Free Plan</Badge>
                    ) : null}
                    {/* Active plan & limits in profile section */}
                    <div className="mt-3 w-full rounded-lg border border-gray-200 bg-gray-50/80 p-3 text-left">
                      <p className="text-xs font-medium text-gray-700 mb-1.5">Plan</p>
                      {subscriptionLoading ? (
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" /> Loading…
                        </p>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-gray-900">
                            {subscriptionData?.package_name || SUBSCRIPTION_PLANS.find((p) => p.package_id === currentPackageId)?.name || "Free"}
                          </p>
                          {subscriptionData?.validity_days_remaining != null && subscriptionData.validity_days_remaining >= 0 && (
                            <p className="text-xs text-gray-600 mt-0.5">{subscriptionData.validity_days_remaining} days left</p>
                          )}
                          {/* Remaining: Interest Sends, Contact Views, Gallery Views */}
                          {(subscriptionData?.remaining_interest != null || subscriptionData?.remaining_contact_view != null || subscriptionData?.remaining_gallery_image_view != null || subscriptionData?.express_interest_limit != null || subscriptionData?.contact_view_limit != null || subscriptionData?.gallery_image_view_limit != null) && (
                            <div className="mt-2 space-y-0.5 text-xs text-gray-600">
                              {subscriptionData.express_interest_limit != null && (
                                <p>
                                  Interest Sends: {subscriptionData.express_interest_limit === 0 ? "Unlimited" : `${subscriptionData.remaining_interest ?? Math.max(0, (subscriptionData.express_interest_limit ?? 0) - (subscriptionData.express_interest_used ?? 0))} left`}
                                  {subscriptionData.express_interest_limit > 0 && ` (${subscriptionData.express_interest_used ?? 0} / ${subscriptionData.express_interest_limit})`}
                                </p>
                              )}
                              {(subscriptionData.contact_view_limit != null || subscriptionData.remaining_contact_view != null) && (
                                <p>
                                  Contact Views: {subscriptionData.contact_view_limit === 0 ? "Unlimited" : `${subscriptionData.remaining_contact_view ?? 0} left`}
                                  {subscriptionData.contact_view_limit != null && subscriptionData.contact_view_limit > 0 && ` (${(subscriptionData.contact_view_limit ?? 0) - (subscriptionData.remaining_contact_view ?? 0)} / ${subscriptionData.contact_view_limit})`}
                                </p>
                              )}
                              {(subscriptionData.gallery_image_view_limit != null || subscriptionData.remaining_gallery_image_view != null) && (
                                <p>
                                  Gallery Views: {subscriptionData.gallery_image_view_limit === 0 ? "Unlimited" : `${subscriptionData.remaining_gallery_image_view ?? 0} left`}
                                  {subscriptionData.gallery_image_view_limit != null && subscriptionData.gallery_image_view_limit > 0 && ` (${(subscriptionData.gallery_image_view_limit ?? 0) - (subscriptionData.remaining_gallery_image_view ?? 0)} / ${subscriptionData.gallery_image_view_limit})`}
                                </p>
                              )}
                            </div>
                          )}
                          {subscriptionData?.package_id === 1 && (subscriptionData?.remaining_interest === 0 || subscriptionData?.remaining_contact_view === 0 || subscriptionData?.remaining_gallery_image_view === 0) && (
                            <p className="mt-2 text-xs font-medium text-amber-700 bg-amber-50 rounded px-2 py-1">Upgrade to Gold to continue using these features.</p>
                          )}
                          <Link href="/subscription" className="inline-block mt-2 text-xs font-medium text-rose-600 hover:text-rose-700">
                            Upgrade / Renew →
                          </Link>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Profile Views</span>
                      <span className="font-semibold">{accountStats.profileViews}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Interests Received</span>
                      <span className="font-semibold">{accountStats.interestsReceived}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Messages</span>
                      <span className="font-semibold">{accountStats.messagesReceived}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Profile Complete</span>
                      <span className="font-semibold text-green-600">
                        {accountStats.profileCompleteness}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
                <TabsList className="grid w-full grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-1 sm:gap-2 h-auto">
                  <TabsTrigger value="profile" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    Profile
                  </TabsTrigger>
                  <TabsTrigger value="shortlists" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    Shortlists
                  </TabsTrigger>
                  <TabsTrigger value="activity" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    Activity
                  </TabsTrigger>
                  <TabsTrigger value="preferences" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    Preferences
                  </TabsTrigger>
                  {/* <TabsTrigger value="m h" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    Privacy
                  </TabsTrigger> */}
                  <TabsTrigger value="subscription" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    Subscription
                  </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile">
                  <Card>
                    <CardHeader className="px-4 sm:px-6">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Personal Information</CardTitle>
                          <CardDescription className="text-sm sm:text-base">Update your personal details and profile information</CardDescription>
                        </div>
                        <Button
                          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                          disabled={profileSaving}
                          className="bg-blue-500 hover:bg-blue-600 text-xs sm:text-sm w-full sm:w-auto"
                        >
                          {profileSaving ? (
                            <>
                              <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 mr-2 animate-spin" />
                              Saving…
                            </>
                          ) : (
                            <>
                              <Edit3 className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                              {isEditing ? "Save Changes" : "Edit Profile"}
                            </>
                          )}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>First Name</Label>
                          <Input
                            value={profileData.firstName}
                            onChange={(e) => handleInputChange("firstName", e.target.value)}
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Last Name</Label>
                          <Input
                            value={profileData.lastName}
                            onChange={(e) => handleInputChange("lastName", e.target.value)}
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input
                            value={profileData.email}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input
                            value={profileData.phone}
                            onChange={(e) => handleInputChange("phone", e.target.value)}
                            disabled={!isEditing}
                            className="w-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Religion</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.religion || SELECT_EMPTY_VALUE}
                              onValueChange={(value) =>
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  religion: value === SELECT_EMPTY_VALUE ? "" : value,
                                  religionOther: value === "Other" ? prev.religionOther : "",
                                  caste: "",
                                  casteOther: "",
                                  subCaste: "",
                                  subCasteOther: "",
                                  gotra: "",
                                  gotraOther: "",
                                }))
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Religion" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                                {publicReligions.length
                                  ? publicReligions.map((r) => (
                                      <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                                    ))
                                  : RELIGIONS.map((religion) => (
                                      <SelectItem key={religion} value={religion}>{religion}</SelectItem>
                                    ))}
                                {publicReligions.length > 0 && !publicReligions.some((r) => r.name === "Other") && (
                                  <SelectItem value="Other">Other</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.religion === "Other" ? profileData.religionOther || profileData.religion : profileData.religion || "—"}
                            </div>
                          )}
                        </div>
                        {isEditing && profileData.religion === "Other" && (
                          <div className="space-y-2">
                            <Label>Other Religion</Label>
                            <Input
                              value={profileData.religionOther}
                              onChange={(e) => handleInputChange("religionOther", e.target.value)}
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Caste</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.caste || SELECT_EMPTY_VALUE}
                              onValueChange={(value) =>
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  caste: value === SELECT_EMPTY_VALUE ? "" : value,
                                  casteOther: value === "Other" ? prev.casteOther : "",
                                  subCaste: "",
                                  subCasteOther: "",
                                }))
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Caste" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                                {publicCastes.length
                                  ? publicCastes.map((c) => (
                                      <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                                    ))
                                  : CASTES.map((caste) => (
                                      <SelectItem key={caste} value={caste}>{caste}</SelectItem>
                                    ))}
                                {(publicCastes.length > 0 && !publicCastes.some((c) => c.name === "Other")) || profileData.religion === "Other" ? (
                                  <SelectItem value="Other">Other</SelectItem>
                                ) : null}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.caste === "Other" ? profileData.casteOther || profileData.caste : profileData.caste || "—"}
                            </div>
                          )}
                        </div>
                        {isEditing && profileData.caste === "Other" && (
                          <div className="space-y-2">
                            <Label>Other Caste</Label>
                            <Input
                              value={profileData.casteOther}
                              onChange={(e) => handleInputChange("casteOther", e.target.value)}
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Sub-caste</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.subCaste || SELECT_EMPTY_VALUE}
                              onValueChange={(value) =>
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  subCaste: value === SELECT_EMPTY_VALUE ? "" : value,
                                  subCasteOther: value === "Other" ? prev.subCasteOther : "",
                                }))
                              }
                              disabled={!profileData.caste}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Sub-caste" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                                {publicSubCastes.length
                                  ? publicSubCastes.map((s) => (
                                      <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                                    ))
                                  : subCasteOptions.map((subCaste) => (
                                      <SelectItem key={subCaste} value={subCaste}>{subCaste}</SelectItem>
                                    ))}
                                {publicSubCastes.length > 0 && !publicSubCastes.some((s) => s.name === "Other") && (
                                  <SelectItem value="Other">Other</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.subCaste === "Other" ? profileData.subCasteOther || profileData.subCaste : profileData.subCaste || "—"}
                            </div>
                          )}
                        </div>
                        {isEditing && profileData.subCaste === "Other" && (
                          <div className="space-y-2">
                            <Label>Other Sub-caste</Label>
                            <Input
                              value={profileData.subCasteOther}
                              onChange={(e) => handleInputChange("subCasteOther", e.target.value)}
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Gotra</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.gotra || SELECT_EMPTY_VALUE}
                              onValueChange={(value) =>
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  gotra: value === SELECT_EMPTY_VALUE ? "" : value,
                                  gotraOther: value === "Other" ? prev.gotraOther : "",
                                }))
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Gotra" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                                {publicGotras.map((g) => (
                                  <SelectItem key={g.id} value={g.name}>{g.name}</SelectItem>
                                ))}
                                {publicGotras.length > 0 && !publicGotras.some((g) => g.name === "Other") && (
                                  <SelectItem value="Other">Other</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.gotra === "Other" ? profileData.gotraOther || profileData.gotra : profileData.gotra || "—"}
                            </div>
                          )}
                        </div>
                        {isEditing && profileData.gotra === "Other" && (
                          <div className="space-y-2">
                            <Label>Other Gotra</Label>
                            <Input
                              value={profileData.gotraOther}
                              onChange={(e) => handleInputChange("gotraOther", e.target.value)}
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Nadi</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.nadi || SELECT_EMPTY_VALUE}
                              onValueChange={(value) =>
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  nadi: value === SELECT_EMPTY_VALUE ? "" : value,
                                  nadiOther: value === "Other" ? prev.nadiOther : "",
                                }))
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Nadi" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                                {publicNadis.length
                                  ? publicNadis.map((n) => (
                                      <SelectItem key={n.id} value={n.name}>{n.name}</SelectItem>
                                    ))
                                  : NADIS.map((nadi) => (
                                      <SelectItem key={nadi} value={nadi}>{nadi}</SelectItem>
                                    ))}
                                {publicNadis.length > 0 && !publicNadis.some((n) => n.name === "Other") && (
                                  <SelectItem value="Other">Other</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.nadi === "Other" ? profileData.nadiOther || profileData.nadi : profileData.nadi || "—"}
                            </div>
                          )}
                        </div>
                        {isEditing && profileData.nadi === "Other" && (
                          <div className="space-y-2">
                            <Label>Other Nadi</Label>
                            <Input
                              value={profileData.nadiOther}
                              onChange={(e) => handleInputChange("nadiOther", e.target.value)}
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Marital Status</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.maritalStatus || SELECT_EMPTY_VALUE}
                              onValueChange={(value) =>
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  maritalStatus: value === SELECT_EMPTY_VALUE ? "" : value,
                                  maritalStatusOther: value === "Other" ? prev.maritalStatusOther : "",
                                }))
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Marital Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                                {publicMaritalStatuses.length
                                  ? publicMaritalStatuses.map((m) => (
                                      <SelectItem key={m.id} value={m.name}>{m.name} ({m.id})</SelectItem>
                                    ))
                                  : MARITAL_STATUS_OPTIONS.map((status) => (
                                      <SelectItem key={status} value={status}>{status}</SelectItem>
                                    ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.maritalStatus === "Other" ? profileData.maritalStatusOther || profileData.maritalStatus : profileData.maritalStatus || "—"}
                            </div>
                          )}
                        </div>
                        {isEditing && profileData.maritalStatus === "Other" && (
                          <div className="space-y-2">
                            <Label>Other Marital Status</Label>
                            <Input
                              value={profileData.maritalStatusOther}
                              onChange={(e) => handleInputChange("maritalStatusOther", e.target.value)}
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Date of Birth</Label>
                          {isEditing ? (
                            <Input
                              type="date"
                              value={profileData.dateOfBirth}
                              onChange={(e) => {
                                const dob = e.target.value
                                handleInputChange("dateOfBirth", dob)
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  dateOfBirth: dob,
                                  age: calculateAge(dob),
                                }))
                              }}
                              className="w-full"
                            />
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.dateOfBirth
                                ? new Date(profileData.dateOfBirth).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })
                                : "—"}
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label>Age <span className="text-xs text-gray-400 font-normal">(auto-calculated from DOB)</span></Label>
                          <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                            {profileData.age ? `${profileData.age} years` : "—"}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Gender</Label>
                          {isEditing ? (
                            <Select
                              value={profileData.gender}
                              onValueChange={(value) => handleInputChange("gender", value)}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Gender" />
                              </SelectTrigger>
                              <SelectContent>
                                {publicGenders.length
                                  ? publicGenders.map((g) => (
                                      <SelectItem key={g.id} value={g.name}>{g.name} ({g.id})</SelectItem>
                                    ))
                                  : GENDER_OPTIONS.map((gender) => (
                                      <SelectItem key={gender} value={gender}>{gender}</SelectItem>
                                    ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                              {profileData.gender || "—"}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Profile Created For</Label>
                        {isEditing ? (
                          onBehalfLoading ? (
                            <div className="h-10 flex items-center text-sm text-gray-500">
                              Loading options...
                            </div>
                          ) : (
                            <Select
                              value={profileData.onbehalfId || ""}
                              onValueChange={(value) => {
                                const selected = resolvedOnBehalfOptions.find(
                                  (option: any) => String(option.id) === String(value)
                                )
                                setProfileData((prev: any) => ({
                                  ...prev,
                                  onbehalfId: value,
                                  onbehalf: selected?.name || "",
                                }))
                              }}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select option" />
                              </SelectTrigger>
                              <SelectContent>
                                {resolvedOnBehalfOptions.map((option: any) => (
                                  <SelectItem key={String(option.id)} value={String(option.id)}>
                                    {option.name} ({option.id})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )
                        ) : (
                          <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                            {profileData.onbehalf || "—"}
                          </div>
                        )}
                      </div>
                       <div>
                        <h3 className="text-lg font-semibold mb-4">Physical Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Height</Label>
                            {isEditing ? (
                              <Select
                                value={profileData.height || undefined}
                                onValueChange={(value) =>
                                  setProfileData((prev: any) => ({
                                    ...prev,
                                    height: value ?? "",
                                    heightOther: value === "Other" ? prev.heightOther : "",
                                    weight: prev.weight,
                                    weightOther: prev.weightOther,
                                  }))
                                }
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select height" />
                                </SelectTrigger>
                                <SelectContent>
                                  {publicHeightOptions.length
                                    ? publicHeightOptions.map((h) => (
                                        <SelectItem key={h.id} value={h.name}>{h.name} ({h.id})</SelectItem>
                                      ))
                                    : HEIGHT_OPTIONS.map((height) => (
                                        <SelectItem key={height} value={height}>{height}</SelectItem>
                                      ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                                {profileData.height === "Other" ? profileData.heightOther || profileData.height : profileData.height || "—"}
                              </div>
                            )}
                          </div>
                          {isEditing && profileData.height === "Other" && (
                            <div className="space-y-2">
                              <Label>Other Height</Label>
                              <Input
                                value={profileData.heightOther}
                                onChange={(e) => handleInputChange("heightOther", e.target.value)}
                                className="w-full"
                              />
                            </div>
                          )}
                          <div className="space-y-2">
                            <Label>Weight</Label>
                            {isEditing ? (
                              <Select
                                value={profileData.weight || undefined}
                                onValueChange={(value) =>
                                  setProfileData((prev: any) => ({
                                    ...prev,
                                    weight: value ?? "",
                                    weightOther: value === "Other" ? prev.weightOther : "",
                                    height: prev.height,
                                    heightOther: prev.heightOther,
                                  }))
                                }
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select weight" />
                                </SelectTrigger>
                                <SelectContent>
                                  {publicWeightOptions.length
                                    ? publicWeightOptions.map((w) => (
                                        <SelectItem key={w.id} value={w.name}>{w.name} ({w.id})</SelectItem>
                                      ))
                                    : WEIGHT_OPTIONS.map((weight) => (
                                        <SelectItem key={weight} value={weight}>{weight}</SelectItem>
                                      ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                                {profileData.weight === "Other" ? profileData.weightOther || profileData.weight : profileData.weight || "—"}
                              </div>
                            )}
                          </div>
                          {isEditing && profileData.weight === "Other" && (
                            <div className="space-y-2">
                              <Label>Other Weight</Label>
                              <Input
                                value={profileData.weightOther}
                                onChange={(e) => handleInputChange("weightOther", e.target.value)}
                                className="w-full"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-4">About Me</h3>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>About Yourself</Label>
                            <Textarea
                              value={profileData.introduction || ""}
                              onChange={(e) => handleInputChange('introduction', e.target.value)}
                              disabled={!isEditing}
                              rows={4}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Hobbies & Interests</Label>
                            {!isEditing ? (
                              <div className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm text-gray-800 min-h-[40px]">
                                {profileData.hobbies ? profileData.hobbies.trim() : "—"}
                              </div>
                            ) : (
                              <>
                                {hobbiesLoading && (hobbies.length === 0 && publicHobbyOptions.length === 0) ? (
                                  <div className="text-sm text-gray-500">Loading hobbies...</div>
                                ) : (
                                  <Select
                                    onValueChange={(value) => {
                                      if (!value || value === "__none__") return
                                      if (selectedHobbies.includes(value)) return
                                      const updated = [...selectedHobbies, value]
                                      setSelectedHobbies(updated)
                                      handleInputChange("hobbies", updated.join(", "))
                                    }}
                                    disabled={!isEditing}
                                  >
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder={(hobbies.length || publicHobbyOptions.length) === 0 ? "Loading hobbies…" : "Select hobby to add"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" className="max-h-[280px] z-[100]" sideOffset={4}>
                                      {(() => {
                                        const options = hobbies.length > 0 ? hobbies : publicHobbyOptions
                                        if (options.length === 0) {
                                          return <SelectItem value="__none__" disabled>No hobbies available</SelectItem>
                                        }
                                        return options.map((hobby) => (
                                          <SelectItem key={String(hobby)} value={String(hobby)}>
                                            {String(hobby)}
                                          </SelectItem>
                                        ))
                                      })()}
                                    </SelectContent>
                                  </Select>
                                )}
                                {selectedHobbies.length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {selectedHobbies.map((hobby: string, index: number) => (
                                      <span
                                        key={index}
                                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full"
                                      >
                                        {hobby}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = selectedHobbies.filter((_, i) => i !== index)
                                            setSelectedHobbies(updated)
                                            handleInputChange("hobbies", updated.join(", "))
                                          }}
                                          className="ml-0.5 rounded-full hover:bg-blue-200 p-0.5"
                                          aria-label="Remove"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Shortlists Tab — responsive layout for mobile, tablet, desktop */}
                <TabsContent value="shortlists" className="mt-4 sm:mt-6 w-full min-w-0 overflow-hidden">
                  <Card className="overflow-hidden w-full">
                    <CardHeader className="px-3 py-4 sm:px-4 sm:py-5 md:px-6">
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg md:text-xl">
                        <Star className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 shrink-0" aria-hidden />
                        <span>My Shortlists</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-3 pb-5 pt-0 sm:px-4 sm:pb-6 md:px-6">
                      {shortlistsLoading ? (
                        <div className="text-center py-10 sm:py-12">
                          <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mx-auto mb-3 animate-spin" aria-hidden />
                          <p className="text-gray-600 text-sm sm:text-base">Loading shortlists...</p>
                        </div>
                      ) : shortlists.length === 0 ? (
                        <div className="text-center py-10 sm:py-12 px-4">
                          <Star className="w-12 h-12 sm:w-14 sm:h-14 text-gray-300 mx-auto mb-4" aria-hidden />
                          <p className="text-gray-600 text-sm sm:text-base mb-2">No shortlisted profiles yet</p>
                          <p className="text-gray-500 text-xs sm:text-sm max-w-sm mx-auto">Start shortlisting profiles you&apos;re interested in from the Matches page!</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6 w-full min-w-0">
                          {(shortlists.filter((s: any) => s != null) as any[]).map((shortlist: any, index: number) => {
                            const userId = shortlist.user_id ?? shortlist.member_id ?? shortlist.id
                            const name = shortlist.name || "N/A"
                            const photo = shortlist.photo || "/placeholder-user.jpg"
                            const code = shortlist.code || "N/A"
                            const age = shortlist.age
                            const country = shortlist.country
                            const height = shortlist.height
                            const religion = shortlist.religion
                            const countryDisplay = typeof country === "object" && country && "name" in country ? (country as { name?: string }).name : country
                            const heightDisplay = typeof height === "object" && height && "name" in height ? (height as { name?: string }).name : height
                            return (
                              <Card key={userId || index} className="overflow-hidden hover:shadow-lg transition-shadow min-w-0 flex flex-col">
                                <CardContent className="relative p-3 sm:p-4 md:p-5 flex flex-col flex-1 min-h-0">
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="outline"
                                    onClick={() => handleRemoveShortlist(userId)}
                                    className="absolute right-2 top-2 sm:right-3 sm:top-3 h-9 w-9 sm:h-8 sm:w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 touch-manipulation min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] z-10"
                                    title="Remove from shortlist"
                                    aria-label="Remove from shortlist"
                                  >
                                    <X className="h-4 w-4" aria-hidden />
                                  </Button>
                                  <div className="flex flex-col items-center text-center min-w-0 flex-1 pt-0">
                                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-2 sm:mb-3 border-2 border-gray-200 shrink-0 flex-shrink-0">
                                      <Image
                                        src={photo}
                                        alt={name}
                                        width={96}
                                        height={96}
                                        className="object-cover w-full h-full"
                                        sizes="(max-width: 480px) 64px, (max-width: 640px) 80px, 96px"
                                      />
                                    </div>
                                    <h3 className="font-semibold text-sm sm:text-base md:text-lg text-gray-900 w-full min-w-0 truncate px-0.5" title={name}>
                                      {name}
                                    </h3>
                                    <p className="text-gray-600 text-xs sm:text-sm mb-1 sm:mb-2 truncate w-full min-w-0">ID: {code}</p>
                                    <div className="space-y-0.5 sm:space-y-1 text-xs sm:text-sm text-gray-600 w-full min-w-0 flex-1">
                                      {age != null && age !== "" && <p className="truncate">Age: {age} years</p>}
                                      {heightDisplay && <p className="truncate">Height: {String(heightDisplay)}{["kg", "cm", "'"].some((u) => String(heightDisplay).includes(u)) ? "" : " ft"}</p>}
                                      {countryDisplay && <p className="truncate break-words line-clamp-2">Location: {countryDisplay}</p>}
                                      {religion && <p className="truncate break-words line-clamp-1">Religion: {religion}</p>}
                                    </div>
                                    <Button
                                      size="sm"
                                      type="button"
                                      onClick={() => handleViewProfile(userId)}
                                      className="mt-3 sm:mt-4 w-full max-w-[180px] sm:max-w-[200px] min-h-[44px] sm:min-h-9 bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm touch-manipulation rounded-lg"
                                    >
                                      View Profile
                                    </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            )
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Activity Tab - Interests (responsive) */}
                <TabsContent value="activity" className="mt-4 sm:mt-6 w-full min-w-0 overflow-hidden">
                  <div className="space-y-6">
                    {/* Interest Requests Received */}
                    <Card className="overflow-hidden w-full border border-gray-200/80 shadow-sm">
                      <CardHeader className="px-4 py-4 sm:px-6 sm:py-5 border-b border-gray-100 bg-gray-50/50">
                        <CardTitle className="text-base sm:text-lg md:text-xl flex items-center gap-2 flex-wrap">
                          <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500 shrink-0" aria-hidden />
                          <span>Interest Requests Received</span>
                          {interestRequests.length > 0 && (
                            <Badge variant="secondary" className="ml-1 font-medium bg-rose-100 text-rose-700 border-0">
                              {interestRequests.length}
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm mt-1.5">
                          People who have expressed interest in your profile
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-4 py-5 sm:px-6 sm:py-6">
                        {interestsLoading ? (
                          <div className="flex flex-col items-center justify-center py-14">
                            <Loader2 className="w-10 h-10 text-rose-400 animate-spin mb-4" aria-hidden />
                            <p className="text-gray-600 text-sm">Loading interest requests...</p>
                          </div>
                        ) : interestRequests.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
                            <div className="rounded-full bg-rose-50 p-4 mb-4">
                              <Heart className="w-10 h-10 text-rose-300" aria-hidden />
                            </div>
                            <p className="text-gray-700 font-medium text-sm sm:text-base mb-1">No interest requests yet</p>
                            <p className="text-gray-500 text-xs sm:text-sm max-w-sm">When someone sends you an interest, it will show up here. Browse Matches to get discovered.</p>
                            <Link href="/matches" className="mt-4 text-sm font-medium text-rose-600 hover:text-rose-700">
                              Browse Matches →
                            </Link>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 w-full min-w-0">
                            {(interestRequests.filter((r: any) => r != null) as any[]).map((request: any, index: number) => {
                              const profileUserId = request.user_id ?? request.member_id
                              const interestId = request.id
                              const name = request.name ?? request.full_name ?? request.first_name ?? "Profile"
                              const photo = request.photo ?? request.profile_photo ?? "/placeholder-user.jpg"
                              const age = request.age
                              const religion = request.religion
                              const country = request.country ?? request.location
                              const mothereTongue = request.mothere_tongue ?? request.mother_tongue
                              const initials = (name || "P").slice(0, 2).toUpperCase()
                              return (
                                <Card key={interestId || profileUserId || index} className="overflow-hidden border border-gray-200/80 hover:border-rose-200 hover:shadow-md transition-all min-w-0 flex flex-col rounded-xl">
                                  <CardContent className="relative p-0 flex flex-col min-h-0">
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="ghost"
                                      onClick={() => handleRejectInterest(interestId)}
                                      className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50"
                                      title="Reject"
                                      aria-label="Reject request"
                                    >
                                      <X className="h-4 w-4" aria-hidden />
                                    </Button>
                                    <div className="p-4 sm:p-5 flex flex-col">
                                      <div className="flex flex-col items-center text-center mb-4">
                                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-gray-100 bg-gray-100 shrink-0">
                                          <Image
                                            src={photo}
                                            alt={name}
                                            width={96}
                                            height={96}
                                            className="object-cover w-full h-full"
                                            sizes="(max-width: 640px) 80px, 96px"
                                            onError={(e) => {
                                              const t = e.target as HTMLImageElement
                                              if (t) {
                                                t.style.display = "none"
                                                const wrap = t.parentElement
                                                if (wrap && !wrap.querySelector("span")) {
                                                  const fallback = document.createElement("span")
                                                  fallback.className = "absolute inset-0 flex items-center justify-center text-xl sm:text-2xl font-semibold text-rose-400 bg-rose-50"
                                                  fallback.textContent = initials
                                                  wrap.appendChild(fallback)
                                                }
                                              }
                                            }}
                                          />
                                        </div>
                                        <h3 className="font-semibold text-gray-900 text-base sm:text-lg mt-3 w-full min-w-0 truncate px-1" title={name}>{name}</h3>
                                      </div>
                                      <ul className="space-y-1.5 text-sm text-gray-600 mb-4 min-w-0">
                                        {age != null && age !== "" && (
                                          <li className="flex items-center gap-2 truncate">
                                            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden />
                                            <span>{age} years</span>
                                          </li>
                                        )}
                                        {religion && (
                                          <li className="flex items-center gap-2 truncate">
                                            <User className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden />
                                            <span>{religion}</span>
                                          </li>
                                        )}
                                        {country && (
                                          <li className="flex items-center gap-2 min-w-0">
                                            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5 self-start" aria-hidden />
                                            <span className="line-clamp-2">{country}</span>
                                          </li>
                                        )}
                                        {mothereTongue && (
                                          <li className="flex items-center gap-2 truncate text-gray-500 text-xs">
                                            <span>{mothereTongue}</span>
                                          </li>
                                        )}
                                      </ul>
                                      <div className="flex gap-2 mt-auto">
                                        <Button
                                          size="sm"
                                          type="button"
                                          variant="outline"
                                          onClick={() => handleViewProfile(profileUserId)}
                                          className="flex-1 min-w-0 h-10 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium"
                                        >
                                          View Profile
                                        </Button>
                                        <Button
                                          size="sm"
                                          type="button"
                                          onClick={() => handleAcceptInterest(interestId)}
                                          className="flex-1 min-w-0 h-10 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium shadow-sm"
                                          title="Accept and start chatting"
                                        >
                                          <Check className="w-4 h-4 mr-1.5 shrink-0" aria-hidden />
                                          Accept
                                        </Button>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* My Interest (Accepted) — they accepted me or I accepted them */}
                    <Card className="overflow-hidden w-full">
                      <CardHeader className="px-3 py-4 sm:px-4 sm:py-5 md:px-6">
                        <CardTitle className="text-base sm:text-lg md:text-xl flex items-center gap-2">
                          <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 shrink-0" aria-hidden />
                          <span>My Interest</span>
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm md:text-base mt-1">
                          Accepted interests — people who accepted your interest or whose interest you accepted
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-3 pb-5 pt-0 sm:px-4 sm:pb-6 md:px-6">
                        {interestsLoading ? (
                          <div className="text-center py-10 sm:py-12">
                            <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mx-auto mb-3 animate-spin" aria-hidden />
                            <p className="text-gray-600 text-sm sm:text-base">Loading...</p>
                          </div>
                        ) : acceptedInterests.length === 0 ? (
                          <div className="text-center py-10 sm:py-12 px-4">
                            <Heart className="w-12 h-12 sm:w-14 sm:h-14 text-gray-300 mx-auto mb-4" aria-hidden />
                            <p className="text-gray-600 text-sm sm:text-base mb-2">No accepted interests yet</p>
                            <p className="text-gray-500 text-xs sm:text-sm max-w-sm mx-auto">When you accept an interest request or someone accepts yours, they will appear here</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 w-full min-w-0">
                            {(acceptedInterests.filter((a: any) => a != null) as any[]).map((item: any, index: number) => {
                              const userId = item.user_id ?? item.member_id ?? item.id
                              const name = item.name ?? item.full_name ?? item.first_name ?? "Profile"
                              const photo = item.photo ?? item.profile_photo ?? "/placeholder-user.jpg"
                              const age = item.age
                              const religion = item.religion
                              const country = item.country ?? item.location
                              const mothereTongue = item.mothere_tongue ?? item.mother_tongue
                              return (
                                <Card key={userId || item.id || index} className="overflow-hidden hover:shadow-lg transition-shadow min-w-0 flex flex-col">
                                  <CardContent className="p-3 sm:p-4 md:p-5 flex flex-col flex-1 min-h-0">
                                    <div className="flex flex-col items-center text-center min-w-0">
                                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-2 sm:mb-3 border-2 border-gray-200 shrink-0">
                                        <Image
                                          src={photo}
                                          alt={name}
                                          width={96}
                                          height={96}
                                          className="object-cover w-full h-full"
                                          sizes="(max-width: 640px) 64px, (max-width: 768px) 80px, 96px"
                                        />
                                      </div>
                                      <Badge className="mb-2 text-xs bg-green-500 text-white">Accepted</Badge>
                                      <h3 className="font-semibold text-sm sm:text-base md:text-lg text-gray-900 w-full min-w-0 truncate px-0.5" title={name}>{name}</h3>
                                      <div className="space-y-0.5 sm:space-y-1 text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 w-full min-w-0 flex-1">
                                        {age && <p className="truncate">Age: {age} years</p>}
                                        {religion && <p className="truncate break-words">Religion: {religion}</p>}
                                        {country && <p className="truncate break-words line-clamp-2">Location: {country}</p>}
                                        {mothereTongue && <p className="truncate break-words">Language: {mothereTongue}</p>}
                                      </div>
                                      <Button
                                        size="sm"
                                        type="button"
                                        onClick={() => handleViewProfile(userId)}
                                        className="w-full max-w-[200px] min-h-[44px] sm:min-h-9 bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm touch-manipulation rounded-lg"
                                      >
                                        View Profile
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* My Interests Sent */}
                    <Card className="overflow-hidden w-full">
                      <CardHeader className="px-3 py-4 sm:px-4 sm:py-5 md:px-6">
                        <CardTitle className="text-base sm:text-lg md:text-xl flex items-center gap-2">
                          <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 shrink-0" aria-hidden />
                          <span>My Interests Sent</span>
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm md:text-base mt-1">
                          Profiles you have expressed interest in
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-3 pb-5 pt-0 sm:px-4 sm:pb-6 md:px-6">
                        {interestsLoading ? (
                          <div className="text-center py-10 sm:py-12">
                            <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mx-auto mb-3 animate-spin" aria-hidden />
                            <p className="text-gray-600 text-sm sm:text-base">Loading...</p>
                          </div>
                        ) : myInterests.length === 0 ? (
                          <div className="text-center py-10 sm:py-12 px-4">
                            <Heart className="w-12 h-12 sm:w-14 sm:h-14 text-gray-300 mx-auto mb-4" aria-hidden />
                            <p className="text-gray-600 text-sm sm:text-base mb-2">No interests sent yet</p>
                            <p className="text-gray-500 text-xs sm:text-sm max-w-sm mx-auto">Start exploring profiles on the Matches page and express your interest!</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 w-full min-w-0">
                            {(myInterests.filter((i: any) => i != null) as any[]).map((interest: any, index: number) => {
                              const userId = interest.user_id ?? interest.member_id ?? interest.id
                              const name = interest.name ?? interest.full_name ?? interest.first_name ?? "Profile"
                              const photo = interest.photo ?? interest.profile_photo ?? "/placeholder-user.jpg"
                              const age = interest.age
                              const religion = interest.religion
                              const country = interest.country ?? interest.location
                              const mothereTongue = interest.mothere_tongue ?? interest.mother_tongue
                              const status = interest.status
                              return (
                                <Card key={userId || index} className="overflow-hidden hover:shadow-lg transition-shadow min-w-0 flex flex-col">
                                  <CardContent className="p-3 sm:p-4 md:p-5 flex flex-col flex-1 min-h-0">
                                    <div className="flex flex-col items-center text-center min-w-0">
                                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-2 sm:mb-3 border-2 border-gray-200 shrink-0">
                                        <Image
                                          src={photo}
                                          alt={name}
                                          width={96}
                                          height={96}
                                          className="object-cover w-full h-full"
                                          sizes="(max-width: 640px) 64px, (max-width: 768px) 80px, 96px"
                                        />
                                      </div>
                                      <h3 className="font-semibold text-sm sm:text-base md:text-lg text-gray-900 w-full min-w-0 truncate px-0.5" title={name}>{name}</h3>
                                      {status && (
                                        <Badge className={`mb-2 text-xs ${
                                          status === "Approved"
                                            ? "bg-green-500"
                                            : status === "Pending"
                                            ? "bg-yellow-500"
                                            : "bg-gray-500"
                                        } text-white`}>
                                          {status}
                                        </Badge>
                                      )}
                                      <div className="space-y-0.5 sm:space-y-1 text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 w-full min-w-0 flex-1">
                                        {age && <p className="truncate">Age: {age} years</p>}
                                        {religion && <p className="truncate break-words">Religion: {religion}</p>}
                                        {country && <p className="truncate break-words line-clamp-2">Location: {country}</p>}
                                        {mothereTongue && <p className="truncate break-words">Language: {mothereTongue}</p>}
                                      </div>
                                      <Button
                                        size="sm"
                                        type="button"
                                        onClick={() => handleViewProfile(userId)}
                                        className="w-full max-w-[200px] min-h-[44px] sm:min-h-9 bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm touch-manipulation rounded-lg"
                                      >
                                        View Profile
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                {/* Preferences Tab - Additional Details */}
                <TabsContent value="preferences" className="space-y-6">
                  <AddressSection />
                  <AstronomicSection />
                  <AttitudeBehaviorSection />
                  <CareerSection />
                  <EducationSection />
                </TabsContent>

                {/* Subscription Tab */}
                <TabsContent value="subscription">
                  <div className="space-y-6">
                    {/* Active Plan & Limits */}
                    <Card>
                      <CardHeader className="px-4 sm:px-6">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                          <Crown className="w-5 h-5 text-yellow-500" />
                          Subscription Details
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                          Your current plan, remaining limits, and upgrade options
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-4 sm:px-6 space-y-4">
                        {subscriptionLoading ? (
                          <div className="flex items-center gap-2 py-6 text-gray-600">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Loading plan details...</span>
                          </div>
                        ) : (
                          <>
                            <div className="rounded-lg border p-4 bg-gray-50">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <p className="text-sm text-gray-600">Active Plan</p>
                                  <p className="text-lg font-semibold text-gray-900">
                                    {subscriptionData?.package_name || SUBSCRIPTION_PLANS.find((p) => p.package_id === currentPackageId)?.name || "Free"}
                                  </p>
                                </div>
                                <Badge className="bg-green-600 text-white">Active</Badge>
                              </div>
                              {(subscriptionData?.validity_end != null || subscriptionData?.validity_days_remaining != null) && (
                                <div className="mt-3 pt-3 border-t border-gray-200 text-sm text-gray-600">
                                  {subscriptionData?.validity_end && (
                                    <p>Valid until: {new Date(subscriptionData.validity_end).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                                  )}
                                  {subscriptionData?.validity_days_remaining != null && subscriptionData.validity_days_remaining >= 0 && (
                                    <p className="font-medium text-gray-800">{subscriptionData.validity_days_remaining} days remaining</p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Remaining limits: Contact Views, Gallery Views, Interest Sends (+ Profile Viewers, Photo Gallery if present) */}
                            {(subscriptionData?.remaining_interest != null || subscriptionData?.remaining_contact_view != null || subscriptionData?.remaining_gallery_image_view != null || subscriptionData?.express_interest_limit != null || subscriptionData?.photo_gallery_limit != null || subscriptionData?.profile_viewers_limit != null) && (
                              <div className="rounded-lg border p-4 bg-slate-50">
                                <p className="text-sm font-medium text-gray-700 mb-3">Remaining limits</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                                  {(subscriptionData.contact_view_limit != null || subscriptionData.remaining_contact_view != null) && (
                                    <div className="flex justify-between sm:flex-col sm:gap-0.5">
                                      <span className="text-gray-600">Contact Views</span>
                                      <span className="font-medium">
                                        {subscriptionData.contact_view_limit === 0 ? "Unlimited" : `${subscriptionData.remaining_contact_view ?? 0} left`}
                                        {subscriptionData.contact_view_limit != null && subscriptionData.contact_view_limit > 0 && ` (${(subscriptionData.contact_view_limit ?? 0) - (subscriptionData.remaining_contact_view ?? 0)} / ${subscriptionData.contact_view_limit})`}
                                      </span>
                                    </div>
                                  )}
                                  {(subscriptionData.gallery_image_view_limit != null || subscriptionData.remaining_gallery_image_view != null) && (
                                    <div className="flex justify-between sm:flex-col sm:gap-0.5">
                                      <span className="text-gray-600">Gallery Views</span>
                                      <span className="font-medium">
                                        {subscriptionData.gallery_image_view_limit === 0 ? "Unlimited" : `${subscriptionData.remaining_gallery_image_view ?? 0} left`}
                                        {subscriptionData.gallery_image_view_limit != null && subscriptionData.gallery_image_view_limit > 0 && ` (${(subscriptionData.gallery_image_view_limit ?? 0) - (subscriptionData.remaining_gallery_image_view ?? 0)} / ${subscriptionData.gallery_image_view_limit})`}
                                      </span>
                                    </div>
                                  )}
                                  {(subscriptionData.express_interest_limit != null || subscriptionData.remaining_interest != null) && (
                                    <div className="flex justify-between sm:flex-col sm:gap-0.5">
                                      <span className="text-gray-600">Interest Sends</span>
                                      <span className="font-medium">
                                        {subscriptionData.express_interest_limit === 0 ? "Unlimited" : `${subscriptionData.remaining_interest ?? Math.max(0, (subscriptionData.express_interest_limit ?? 0) - (subscriptionData.express_interest_used ?? 0))} left`}
                                        {subscriptionData.express_interest_limit != null && subscriptionData.express_interest_limit > 0 && ` (${subscriptionData.express_interest_used ?? 0} / ${subscriptionData.express_interest_limit})`}
                                      </span>
                                    </div>
                                  )}
                                  {subscriptionData.photo_gallery_limit != null && (
                                    <div className="flex justify-between sm:flex-col sm:gap-0.5">
                                      <span className="text-gray-600">Photo Gallery</span>
                                      <span className="font-medium">
                                        {subscriptionData.photo_gallery_limit === 0 ? "Unlimited" : `${Math.max(0, (subscriptionData.photo_gallery_limit ?? 0) - (subscriptionData.photo_gallery_used ?? 0))} left`}
                                        {subscriptionData.photo_gallery_limit > 0 && ` (${subscriptionData.photo_gallery_used ?? 0} / ${subscriptionData.photo_gallery_limit})`}
                                      </span>
                                    </div>
                                  )}
                                  {subscriptionData.profile_viewers_limit != null && (
                                    <div className="flex justify-between sm:flex-col sm:gap-0.5">
                                      <span className="text-gray-600">Profile Viewers</span>
                                      <span className="font-medium">
                                        {subscriptionData.profile_viewers_limit === 0 ? "Unlimited" : `${Math.max(0, (subscriptionData.profile_viewers_limit ?? 0) - (subscriptionData.profile_viewers_used ?? 0))} left`}
                                        {subscriptionData.profile_viewers_limit > 0 && ` (${subscriptionData.profile_viewers_used ?? 0} / ${subscriptionData.profile_viewers_limit})`}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                {subscriptionData?.package_id === 1 && (subscriptionData?.remaining_interest === 0 || subscriptionData?.remaining_contact_view === 0 || subscriptionData?.remaining_gallery_image_view === 0) && (
                                  <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                                    <p className="text-sm font-medium text-amber-800">You&apos;ve used your free limits.</p>
                                    <p className="text-xs text-amber-700 mt-0.5">Upgrade to Gold to get more Contact Views, Gallery Views, and Interest Sends.</p>
                                    <Link href="/subscription" className="inline-block mt-2">
                                      <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">Upgrade to Gold</Button>
                                    </Link>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2">
                              <Link href="/subscription">
                                <Button>Upgrade plan</Button>
                              </Link>
                              <Link href="/subscription">
                                <Button variant="outline">Renew / View plans</Button>
                              </Link>
                            </div>
                          </>
                        )}
                        <div className="grid sm:grid-cols-2 gap-4 pt-2">
                          {SUBSCRIPTION_PLANS.map((plan) => {
                            const isActive = plan.package_id === currentPackageId
                            return (
                              <Card
                                key={plan.package_id}
                                className={`border ${isActive ? "ring-2 ring-rose-500" : ""}`}
                              >
                                <CardHeader className="pb-2">
                                  <div className="flex items-center justify-between">
                                    <CardTitle className="text-base">{plan.name}</CardTitle>
                                    {isActive && <Badge className="bg-rose-500 text-white">Current</Badge>}
                                  </div>
                                  <CardDescription className="text-sm text-gray-600">
                                    {plan.price_text} / {plan.validity_text}
                                  </CardDescription>
                                </CardHeader>
                                <CardContent className="pt-0">
                                  <ul className="text-sm text-gray-700 space-y-1">
                                    {plan.features.map((feature) => (
                                      <li key={feature} className="flex items-center gap-2">
                                        <Check className="w-4 h-4 text-green-500" />
                                        <span>{feature}</span>
                                      </li>
                                    ))}
                                  </ul>
                                  <div className="mt-4">
                                    <Link href="/subscription">
                                      <Button className="w-full" variant={isActive ? "outline" : "default"}>
                                        {isActive ? "View Details" : "View Plan"}
                                      </Button>
                                    </Link>
                                  </div>
                                </CardContent>
                              </Card>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Payment history (subscription / Razorpay payments) */}
                    <Card>
                      <CardHeader className="px-4 sm:px-6">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                          <Receipt className="w-5 h-5 text-indigo-500" />
                          Payment history
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                          Your subscription and plan payments (Razorpay, etc.)
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-4 sm:px-6">
                        {paymentHistoryLoading ? (
                          <div className="flex items-center gap-2 py-6 text-gray-600">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Loading payment history...</span>
                          </div>
                        ) : paymentHistory.length === 0 ? (
                          <div className="text-center py-8">
                            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">No payments yet</p>
                            <p className="text-sm text-gray-500 mt-1">When you buy a plan (e.g. Gold via Razorpay), it will appear here.</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {paymentHistory.map((payment: any, index: number) => {
                              const amount = payment.amount ?? payment.data?.amount ?? "0"
                              const amountStr = typeof amount === "string" ? amount : (Number(amount)?.toFixed(2) ?? "0.00")
                              return (
                                <div key={payment.package_payment_id ?? payment.id ?? index} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border rounded-lg bg-gray-50/50">
                                  <div className="flex items-start gap-3 min-w-0 flex-1">
                                    <Receipt className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                                    <div className="min-w-0">
                                      <p className="font-semibold text-sm sm:text-base">{payment.package_name ?? "Plan"}</p>
                                      <p className="text-xs text-gray-500 mt-0.5">
                                        {payment.payment_code && <span className="font-mono">{payment.payment_code}</span>}
                                        {payment.payment_code && payment.date && " · "}
                                        {payment.date ?? payment.created_at ?? "—"}
                                      </p>
                                      <p className="text-xs text-gray-600 mt-1">
                                        {payment.payment_method ?? "—"} ·{" "}
                                        <span className={payment.payment_status === "Paid" ? "text-green-600 font-medium" : "text-amber-600"}>
                                          {payment.payment_status ?? "—"}
                                        </span>
                                      </p>
                                    </div>
                                  </div>
                                  <div className="font-semibold text-green-600 whitespace-nowrap">
                                    {amountStr.includes("₹") ? amountStr : `₹${amountStr}`}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Wallet Balance */}
                    <Card>
                      <CardHeader className="px-4 sm:px-6">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                          <Wallet className="w-5 h-5 text-green-500" />
                          Wallet Balance
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-4 sm:px-6">
                        {walletLoading ? (
                          <div className="text-center py-8">
                            <p className="text-gray-600">Loading balance...</p>
                          </div>
                        ) : (
                          <div className="text-center py-6">
                            <div className="text-4xl font-bold text-green-600 mb-2">
                              ₹{walletBalance?.balance || walletBalance?.data?.balance || "0.00"}
                            </div>
                            <p className="text-gray-600">Available Balance</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Wallet Transactions */}
                    <Card>
                      <CardHeader className="px-4 sm:px-6">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-blue-500" />
                          Wallet Transactions
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                          Your recent wallet transactions
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-4 sm:px-6">
                        {walletTransactions.length === 0 ? (
                          <div className="text-center py-8">
                            <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">No transactions yet</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {walletTransactions.map((transaction: any, index: number) => {
                              const rawAmount = transaction?.amount ?? transaction?.data?.amount ?? 0
                              const amount = (() => {
                                const n = Number(rawAmount)
                                return Number.isFinite(n) ? n : 0
                              })()
                              const isCredit = transaction.type === "credit" || amount > 0
                              return (
                              <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border rounded-lg">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  {isCredit ? (
                                    <TrendingUp className="w-5 h-5 text-green-500 flex-shrink-0" />
                                  ) : (
                                    <TrendingDown className="w-5 h-5 text-red-500 flex-shrink-0" />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-sm sm:text-base truncate">{transaction.description || transaction.remark || "Transaction"}</p>
                                    <p className="text-xs sm:text-sm text-gray-500">
                                      {transaction.created_at || transaction.date || "N/A"}
                                    </p>
                                  </div>
                                </div>
                                <div className={`font-semibold text-sm sm:text-base whitespace-nowrap ${
                                  isCredit ? "text-green-600" : "text-red-600"
                                }`}>
                                  {isCredit ? "+" : "-"}₹{Math.abs(amount).toFixed(2)}
                                </div>
                              </div>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Withdraw History */}
                    <Card>
                      <CardHeader className="px-4 sm:px-6">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                          <TrendingDown className="w-5 h-5 text-orange-500" />
                          Withdraw Request History
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                          Your withdrawal requests
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-4 sm:px-6">
                        {withdrawHistory.length === 0 ? (
                          <div className="text-center py-8">
                            <TrendingDown className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">No withdrawal requests yet</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {withdrawHistory.map((withdraw: any, index: number) => {
                              const rawAmt = withdraw?.amount ?? withdraw?.data?.amount ?? 0
                              const withdrawNum = Number.isFinite(Number(rawAmt)) ? Number(rawAmt) : 0
                              return (
                              <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border rounded-lg">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-sm sm:text-base">Withdrawal Request</p>
                                  <p className="text-xs sm:text-sm text-gray-500">
                                    {withdraw.created_at || withdraw.date || "N/A"}
                                  </p>
                                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                                    Status: <span className={`font-semibold ${
                                      withdraw.status === "Approved" 
                                        ? "text-green-600" 
                                        : withdraw.status === "Pending" 
                                        ? "text-yellow-600" 
                                        : "text-red-600"
                                    }`}>
                                      {withdraw.status || "Pending"}
                                    </span>
                                  </p>
                                </div>
                                <div className="font-semibold text-sm sm:text-base text-red-600 whitespace-nowrap">
                                  -₹{withdrawNum.toFixed(2)}
                                </div>
                              </div>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </section>

      {/* ── API Response Data (only when ?debug=1) ── */}
      {searchParams.get("debug") === "1" && (
      <section className="py-10 px-4 md:px-6 bg-gray-100 border-t border-gray-200">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-xl font-bold text-gray-700 mb-6">API Response Data</h2>
          <div className="grid md:grid-cols-2 gap-6">

            {/* 1. Session (localStorage) */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-blue-700">Session User <span className="text-xs font-normal text-gray-500">(localStorage)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {sessionUser ? JSON.stringify(sessionUser, null, 2) : "Not logged in"}
                </pre>
              </CardContent>
            </Card>

            {/* 2. Public Profile */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-blue-700">Public Profile <span className="text-xs font-normal text-gray-500">(GET /member/public-profile/:id)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {profile ? JSON.stringify(profile, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 3. Mapped profileData */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-blue-700">Mapped Profile State <span className="text-xs font-normal text-gray-500">(GET /member/basic-info)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {JSON.stringify(profileData, null, 2)}
                </pre>
              </CardContent>
            </Card>

            {/* 4. Wallet Balance */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-green-700">Wallet Balance <span className="text-xs font-normal text-gray-500">(GET /member/my-wallet-balance)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {walletBalance ? JSON.stringify(walletBalance, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 5. Wallet Transactions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-green-700">Wallet Transactions <span className="text-xs font-normal text-gray-500">(GET /member/wallet)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {walletTransactions.length > 0 ? JSON.stringify(walletTransactions, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 6. Withdraw History */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-green-700">Withdraw History <span className="text-xs font-normal text-gray-500">(GET /member/wallet-withdraw-request-history)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {withdrawHistory.length > 0 ? JSON.stringify(withdrawHistory, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 7. My Interests (Sent) */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-purple-700">My Interests (Sent) <span className="text-xs font-normal text-gray-500">(GET /member/my-interests)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {myInterests.length > 0 ? JSON.stringify(myInterests, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 8. Interest Requests (Received) */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-purple-700">Interest Requests (Received) <span className="text-xs font-normal text-gray-500">(GET /member/interest-requests)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {interestRequests.length > 0 ? JSON.stringify(interestRequests, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 9. Shortlists */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-orange-700">Shortlists <span className="text-xs font-normal text-gray-500">(GET /member/my-shortlists)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {shortlists.length > 0 ? JSON.stringify(shortlists, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>

            {/* 10. Spiritual Background — hidden per product requirement */}
            {false && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-rose-700">Spiritual Background</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-white border rounded p-3 overflow-auto max-h-60 text-gray-800 whitespace-pre-wrap break-all">
                  {spiritualData ? JSON.stringify(spiritualData, null, 2) : "No data"}
                </pre>
              </CardContent>
            </Card>
            )}

          </div>
        </div>
      </section>
      )}

      <Footer />
    </div>
  )
}



// "use client"

// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Textarea } from "@/components/ui/textarea"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { User, Mail, Phone, MapPin, Calendar, Briefcase, GraduationCap, Heart, Settings, Camera, Edit3, Crown, Eye, MessageCircle, Star, Shield, Bell, CreditCard } from 'lucide-react'
// import Image from "next/image"
// import Navbar from "@/components/navbar"
// import Footer from "@/components/footer"
// import Link from "next/link"
// import { useEffect } from "react"

// export default function MyAccountPage() {
//   const [isEditing, setIsEditing] = useState(false)
//   const [user, setUser] = useState<any>(null)
//   const [profileData, setProfileData] = useState({
//     firstName: "Rajesh",
//     lastName: "Kumar",
//     email: "rajesh.kumar@email.com",
//     phone: "+91 9876543210",
//     dateOfBirth: "1992-05-15",
//     gender: "Male",
//     height: "5'10\"",
//     weight: "75 kg",
//     religion: "Hindu",
//     caste: "Brahmin",
//     motherTongue: "Hindi",
//     maritalStatus: "Never Married",
//     profession: "Software Engineer",
//     company: "Tech Solutions Pvt Ltd",
//     salary: "₹12-15 LPA",
//     education: "B.Tech Computer Science",
//     college: "IIT Delhi",
//     country: "India",
//     state: "Delhi",
//     city: "New Delhi",
//     address: "Sector 15, Dwarka",
//     about: "I am a software engineer working in Delhi. I love traveling, reading books, and spending time with family. Looking for a life partner who shares similar values and interests.",
//     hobbies: "Reading, Traveling, Photography, Cooking",
//     profileFor: "Myself"
//   })

//   const [accountStats] = useState({
//     profileViews: 1247,
//     interestsReceived: 89,
//     interestsSent: 45,
//     messagesReceived: 156,
//     profileCompleteness: 85,
//     memberSince: "January 2024",
//     lastLogin: "2 hours ago",
//     isPremium: true,
//     premiumExpiry: "March 2025"
//   })

//   const handleSave = () => {
//     setIsEditing(false)
//     // Save profile data logic here
//     console.log("Profile saved:", profileData)
//   }

//   const handleInputChange = (field: string, value: string) => {
//     setProfileData(prev => ({ ...prev, [field]: value }))
//   }
//    useEffect(() => {
//     const savedUser = localStorage.getItem("user")
//     if (savedUser) {
//       setUser(JSON.parse(savedUser))
//     }
//   }, [])

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar />

//       {/* Header Section */}
//       <section className="pt-20 pb-8 px-4 md:px-6 bg-gradient-to-r from-blue-500 to-purple-500">
//         <div className="container mx-auto max-w-6xl">
//           <div className="text-center text-white">
//             <h1 className="text-3xl md:text-4xl font-bold mb-4">My Account</h1>
//             <p className="text-xl text-blue-100">Manage your profile and account settings</p>
//           </div>
//         </div>
//       </section>

//       {/* Account Content */}
//       <section className="py-12 px-4 md:px-6">
//         <div className="container mx-auto max-w-6xl">
//           <div className="grid lg:grid-cols-4 gap-8">
            
//             {/* Sidebar */}
//             <div className="lg:col-span-1">
//               <Card className="sticky top-24">
//                 <CardContent className="p-6">
//                   <div className="text-center mb-6">
//                     <div className="relative inline-block">
//                       <Image
//                         src="/placeholder.svg?height=120&width=120"
//                         alt="Profile"
//                         width={120}
//                         height={120}
//                         className="rounded-full mx-auto mb-4"
//                       />
//                       <Button size="sm" className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0">
//                         <Camera className="w-4 h-4" />
//                       </Button>
//                     </div>
//                     <h3 className="font-semibold text-lg flex items-center justify-center gap-2">
//                       {profileData.firstName} {profileData.lastName}
//                       {/* {user.name} */}
//                       {accountStats.isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
//                     </h3>
//                     <p className="text-gray-600 text-sm">{profileData.profession}</p>
//                     {accountStats.isPremium && (
//                       <Badge className="mt-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
//                         Premium Member
//                       </Badge>
//                     )}
//                   </div>

//                   {/* Quick Stats */}
//                   <div className="space-y-4">
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-600">Profile Views</span>
//                       <span className="font-semibold">{accountStats.profileViews}</span>
//                     </div>
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-600">Interests Received</span>
//                       <span className="font-semibold">{accountStats.interestsReceived}</span>
//                     </div>
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-600">Messages</span>
//                       <span className="font-semibold">{accountStats.messagesReceived}</span>
//                     </div>
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-600">Profile Complete</span>
//                       <span className="font-semibold text-green-600">{accountStats.profileCompleteness}%</span>
//                     </div>
//                   </div>

//                   <div className="mt-6 pt-6 border-t border-gray-200">
//                     <div className="text-xs text-gray-500 space-y-1">
//                       <p>Member since: {accountStats.memberSince}</p>
//                       <p>Last login: {accountStats.lastLogin}</p>
//                       {accountStats.isPremium && (
//                         <p>Premium expires: {accountStats.premiumExpiry}</p>
//                       )}
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             </div>

//             {/* Main Content */}
//             <div className="lg:col-span-3">
//               <Tabs defaultValue="profile" className="space-y-6">
//                 <TabsList className="grid w-full grid-cols-5">
//                   <TabsTrigger value="profile" className="flex items-center gap-2">
//                     <User className="w-4 h-4" />
//                     Profile
//                   </TabsTrigger>
//                   <TabsTrigger value="activity" className="flex items-center gap-2">
//                     <Eye className="w-4 h-4" />
//                     Activity
//                   </TabsTrigger>
//                   <TabsTrigger value="preferences" className="flex items-center gap-2">
//                     <Heart className="w-4 h-4" />
//                     Preferences
//                   </TabsTrigger>
//                   <TabsTrigger value="privacy" className="flex items-center gap-2">
//                     <Shield className="w-4 h-4" />
//                     Privacy
//                   </TabsTrigger>
//                   <TabsTrigger value="subscription" className="flex items-center gap-2">
//                     <CreditCard className="w-4 h-4" />
//                     Subscription
//                   </TabsTrigger>
//                 </TabsList>

//                 {/* Profile Tab */}
//                 <TabsContent value="profile">
//                   <Card>
//                     <CardHeader>
//                       <div className="flex items-center justify-between">
//                         <div>
//                           <CardTitle>Personal Information</CardTitle>
//                           <CardDescription>Update your personal details and profile information</CardDescription>
//                         </div>
//                         <Button
//                           onClick={() => isEditing ? handleSave() : setIsEditing(true)}
//                           className="bg-blue-500 hover:bg-blue-600"
//                         >
//                           <Edit3 className="w-4 h-4 mr-2" />
//                           {isEditing ? 'Save Changes' : 'Edit Profile'}
//                         </Button>
//                       </div>
//                     </CardHeader>
//                     <CardContent className="space-y-6">
//                       {/* Basic Information */}
//                       <div>
//                         <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
//                         <div className="grid md:grid-cols-2 gap-4">
//                           <div className="space-y-2">
//                             <Label>First Name</Label>
//                             <Input
//                               value={profileData.firstName}
//                               onChange={(e) => handleInputChange('firstName', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Last Name</Label>
//                             <Input
//                               value={profileData.lastName}
//                               onChange={(e) => handleInputChange('lastName', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Email</Label>
//                             <Input
//                               value={profileData.email}
//                               onChange={(e) => handleInputChange('email', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Phone</Label>
//                             <Input
//                               value={profileData.phone}
//                               onChange={(e) => handleInputChange('phone', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Date of Birth</Label>
//                             <Input
//                               type="date"
//                               value={profileData.dateOfBirth}
//                               onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Gender</Label>
//                             <Select
//                               value={profileData.gender}
//                               onValueChange={(value) => handleInputChange('gender', value)}
//                               disabled={!isEditing}
//                             >
//                               <SelectTrigger>
//                                 <SelectValue />
//                               </SelectTrigger>
//                               <SelectContent>
//                                 <SelectItem value="Male">Male</SelectItem>
//                                 <SelectItem value="Female">Female</SelectItem>
//                               </SelectContent>
//                             </Select>
//                           </div>
//                         </div>
//                       </div>

//                       {/* Physical Details */}
//                       <div>
//                         <h3 className="text-lg font-semibold mb-4">Physical Details</h3>
//                         <div className="grid md:grid-cols-2 gap-4">
//                           <div className="space-y-2">
//                             <Label>Height</Label>
//                             <Input
//                               value={profileData.height}
//                               onChange={(e) => handleInputChange('height', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Weight</Label>
//                             <Input
//                               value={profileData.weight}
//                               onChange={(e) => handleInputChange('weight', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                         </div>
//                       </div>

//                       {/* Religious Details */}
//                       <div>
//                         <h3 className="text-lg font-semibold mb-4">Religious & Cultural Details</h3>
//                         <div className="grid md:grid-cols-3 gap-4">
//                           <div className="space-y-2">
//                             <Label>Religion</Label>
//                             <Input
//                               value={profileData.religion}
//                               onChange={(e) => handleInputChange('religion', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Caste</Label>
//                             <Input
//                               value={profileData.caste}
//                               onChange={(e) => handleInputChange('caste', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Mother Tongue</Label>
//                             <Input
//                               value={profileData.motherTongue}
//                               onChange={(e) => handleInputChange('motherTongue', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                         </div>
//                       </div>

//                       {/* Professional Details */}
//                       <div>
//                         <h3 className="text-lg font-semibold mb-4">Professional Details</h3>
//                         <div className="grid md:grid-cols-2 gap-4">
//                           <div className="space-y-2">
//                             <Label>Profession</Label>
//                             <Input
//                               value={profileData.profession}
//                               onChange={(e) => handleInputChange('profession', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Company</Label>
//                             <Input
//                               value={profileData.company}
//                               onChange={(e) => handleInputChange('company', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Annual Income</Label>
//                             <Input
//                               value={profileData.salary}
//                               onChange={(e) => handleInputChange('salary', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Education</Label>
//                             <Input
//                               value={profileData.education}
//                               onChange={(e) => handleInputChange('education', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                         </div>
//                       </div>

//                       {/* Location Details */}
//                       <div>
//                         <h3 className="text-lg font-semibold mb-4">Location Details</h3>
//                         <div className="grid md:grid-cols-2 gap-4">
//                           <div className="space-y-2">
//                             <Label>Country</Label>
//                             <Input
//                               value={profileData.country}
//                               onChange={(e) => handleInputChange('country', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>State</Label>
//                             <Input
//                               value={profileData.state}
//                               onChange={(e) => handleInputChange('state', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>City</Label>
//                             <Input
//                               value={profileData.city}
//                               onChange={(e) => handleInputChange('city', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Address</Label>
//                             <Input
//                               value={profileData.address}
//                               onChange={(e) => handleInputChange('address', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                         </div>
//                       </div>

//                       {/* About Me */}
//                       <div>
//                         <h3 className="text-lg font-semibold mb-4">About Me</h3>
//                         <div className="space-y-4">
//                           <div className="space-y-2">
//                             <Label>About Yourself</Label>
//                             <Textarea
//                               value={profileData.about}
//                               onChange={(e) => handleInputChange('about', e.target.value)}
//                               disabled={!isEditing}
//                               rows={4}
//                             />
//                           </div>
//                           <div className="space-y-2">
//                             <Label>Hobbies & Interests</Label>
//                             <Input
//                               value={profileData.hobbies}
//                               onChange={(e) => handleInputChange('hobbies', e.target.value)}
//                               disabled={!isEditing}
//                             />
//                           </div>
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>

//                 {/* Activity Tab */}
//                 <TabsContent value="activity">
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Account Activity</CardTitle>
//                       <CardDescription>View your recent activity and interactions</CardDescription>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
//                         <div className="text-center p-4 bg-blue-50 rounded-lg">
//                           <Eye className="w-8 h-8 text-blue-500 mx-auto mb-2" />
//                           <div className="text-2xl font-bold text-blue-600">{accountStats.profileViews}</div>
//                           <div className="text-sm text-gray-600">Profile Views</div>
//                         </div>
//                         <div className="text-center p-4 bg-rose-50 rounded-lg">
//                           <Heart className="w-8 h-8 text-rose-500 mx-auto mb-2" />
//                           <div className="text-2xl font-bold text-rose-600">{accountStats.interestsReceived}</div>
//                           <div className="text-sm text-gray-600">Interests Received</div>
//                         </div>
//                         <div className="text-center p-4 bg-green-50 rounded-lg">
//                           <MessageCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
//                           <div className="text-2xl font-bold text-green-600">{accountStats.messagesReceived}</div>
//                           <div className="text-sm text-gray-600">Messages</div>
//                         </div>
//                         <div className="text-center p-4 bg-purple-50 rounded-lg">
//                           <Star className="w-8 h-8 text-purple-500 mx-auto mb-2" />
//                           <div className="text-2xl font-bold text-purple-600">{accountStats.profileCompleteness}%</div>
//                           <div className="text-sm text-gray-600">Profile Complete</div>
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>

//                 {/* Other tabs content can be added here */}
//                 <TabsContent value="preferences">
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Partner Preferences</CardTitle>
//                       <CardDescription>Set your ideal partner preferences</CardDescription>
//                     </CardHeader>
//                     <CardContent>
//                       <p className="text-gray-600">Partner preferences settings will be available here.</p>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>

//                 <TabsContent value="privacy">
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Privacy Settings</CardTitle>
//                       <CardDescription>Manage your privacy and security settings</CardDescription>
//                     </CardHeader>
//                     <CardContent>
//                       <p className="text-gray-600">Privacy settings will be available here.</p>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>

//                 <TabsContent value="subscription">
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Subscription Details</CardTitle>
//                       <CardDescription>Manage your subscription and billing</CardDescription>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="space-y-4">
//                         <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
//                           <div className="flex items-center gap-3">
//                             <Crown className="w-6 h-6 text-yellow-500" />
//                             <div>
//                               <div className="font-semibold">Premium Membership</div>
//                               <div className="text-sm text-gray-600">Expires on {accountStats.premiumExpiry}</div>
//                             </div>
//                           </div>
//                            <Link href="subscription">
//                           <Button className="bg-yellow-500 hover:bg-yellow-600">
//                             Renew Now
//                           </Button>
//                            </Link>
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>
//               </Tabs>
//             </div>
//           </div>
//         </div>
//       </section>

//       <Footer />
//     </div>
//   )
// }
