"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff, Heart } from "lucide-react"
import Link from "next/link"
import Navbar from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"  
import { useAuth } from "@/app/Context/AuthContext"
import { CASTE_SUBCASTE_MAP } from "@/data/caste-options"
import { spiritualBackgroundApi } from "@/lib/matrimonialApi"

interface OnBehalfOption {
  id: number
  name: string
}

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

const MARITAL_STATUS_OPTIONS = [
  "Never Married",
  "Married",
  "Divorced",
  "Widowed",
  "Separated",
  "Annulled",
  "Other",
]

// Fallback when API fails — Profile Created For
const ON_BEHALF_FALLBACK: OnBehalfOption[] = [
  { id: 1, name: "Self" },
  { id: 2, name: "Son" },
  { id: 3, name: "Daughter" },
  { id: 4, name: "Brother" },
  { id: 5, name: "Sister" },
  { id: 6, name: "Father" },
  { id: 7, name: "Mother" },
  { id: 8, name: "Other" },
]

const HEIGHT_OPTIONS = [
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

export default function RegisterPage() {
  const { toast } = useToast()
  const router = useRouter()
  const { user, login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [onBehalfOptions, setOnBehalfOptions] = useState<OnBehalfOption[]>([])
  const [loadingOnBehalf, setLoadingOnBehalf] = useState(true)
  const [religionOptions, setReligionOptions] = useState<{ id: number; name: string }[]>([])
  const [casteOptions, setCasteOptions] = useState<{ id: number; name: string }[]>([])
  const [subCasteOptions, setSubCasteOptions] = useState<{ id: number; name: string }[]>([])
  const [genderOptions, setGenderOptions] = useState<{ id: number; name: string }[]>([])
  const [maritalStatusOptions, setMaritalStatusOptions] = useState<{ id: number; name: string }[]>([])
  const [heightOptions, setHeightOptions] = useState<{ id: number; name: string }[]>([])
  const [weightOptions, setWeightOptions] = useState<{ id: number; name: string }[]>([])

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    gender: "",
    dateOfBirth: "",
    onBehalf: "",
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
    height: "",
    heightOther: "",
    weight: "",
    weightOther: "",
    agreeToTerms: false,
    agreeToPrivacy: false,
  })

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
    if (token || user) {
      router.push("/my-account")
    }
  }, [user, router])

  // Fetch on-behalf, religions, genders, and marital statuses from API for dropdowns
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        setLoadingOnBehalf(true)
        const [onBehalfList, religionsList, gendersList, maritalStatusesList, heightOpts, weightOpts] = await Promise.all([
          spiritualBackgroundApi.getOnBehalf(),
          spiritualBackgroundApi.getReligions(),
          spiritualBackgroundApi.getGenders(),
          spiritualBackgroundApi.getMaritalStatuses(),
          spiritualBackgroundApi.getHeightOptions(),
          spiritualBackgroundApi.getWeightOptions(),
        ])
        setOnBehalfOptions(Array.isArray(onBehalfList) ? onBehalfList.map((o) => ({ id: o.id, name: o.name })) : [])
        setReligionOptions(Array.isArray(religionsList) ? religionsList : [])
        setGenderOptions(Array.isArray(gendersList) ? gendersList : [])
        setMaritalStatusOptions(Array.isArray(maritalStatusesList) ? maritalStatusesList : [])
        setHeightOptions(
          Array.isArray(heightOpts) && heightOpts.length > 0 && typeof heightOpts[0] === "object" && heightOpts[0] !== null && "id" in heightOpts[0]
            ? (heightOpts as { id: number; name: string }[])
            : []
        )
        setWeightOptions(
          Array.isArray(weightOpts) && weightOpts.length > 0 && typeof weightOpts[0] === "object" && weightOpts[0] !== null && "id" in weightOpts[0]
            ? (weightOpts as { id: number; name: string }[])
            : []
        )
      } catch (error) {
        console.error("Error fetching lookup options:", error)
        toast({
          title: "Error",
          description: "Failed to load some options. Please refresh the page.",
          variant: "destructive",
        })
      } finally {
        setLoadingOnBehalf(false)
      }
    }
    fetchLookups()
  }, [toast])

  // When religion changes, fetch castes for that religion; fallback to static list if API fails
  useEffect(() => {
    const religionName = formData.religion?.trim()
    if (!religionName || religionName === "Other") {
      setCasteOptions([])
      return
    }
    const religionId = religionOptions.find((r) => r.name === religionName)?.id
    const fetchCastes = async () => {
      if (religionId != null) {
        try {
          const list = await spiritualBackgroundApi.getCastes(religionId)
          if (Array.isArray(list) && list.length > 0) {
            setCasteOptions(list)
            return
          }
        } catch {
          // fall through to fallback
        }
      }
      // Fallback: use static castes so dropdown and sub-caste still work
      setCasteOptions(CASTES.map((name, i) => ({ id: i + 1, name })))
    }
    fetchCastes()
  }, [formData.religion, religionOptions])


  // When caste changes, fetch sub-castes for that caste; fallback to static list if API fails
  useEffect(() => {
    const casteName = formData.caste?.trim()
    if (!casteName || casteName === "Other") {
      setSubCasteOptions([])
      return
    }
    const casteId = casteOptions.find((c) => c.name === casteName)?.id
    const fetchSubCastes = async () => {
      if (casteId != null) {
        try {
          const list = await spiritualBackgroundApi.getSubCastes(casteId)
          if (Array.isArray(list) && list.length > 0) {
            setSubCasteOptions(list)
            return
          }
        } catch {
          // fall through to fallback
        }
      }
      // Fallback: use static sub-castes from CASTE_SUBCASTE_MAP
      const staticSubCastes = CASTE_SUBCASTE_MAP[casteName]
      if (Array.isArray(staticSubCastes) && staticSubCastes.length > 0) {
        setSubCasteOptions(staticSubCastes.map((name, i) => ({ id: i + 1, name })))
      } else {
        setSubCasteOptions([])
      }
    }
    fetchSubCastes()
  }, [formData.caste, casteOptions])

  const handleChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleNext = () => {
    if (currentStep === 1 && (!formData.firstName || !formData.lastName || !formData.email || !formData.phone)) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }
    if (currentStep === 2 && (!formData.password || !formData.confirmPassword)) {
      toast({
        title: "Validation Error",
        description: "Please enter and confirm your password",
        variant: "destructive",
      })
      return
    }
    if (currentStep === 3) {
      const requiresOtherReligion =
        formData.religion === "Other" && !formData.religionOther.trim()
      const requiresOtherCaste = formData.caste === "Other" && !formData.casteOther.trim()
      const requiresOtherSubCaste = formData.subCaste === "Other" && !formData.subCasteOther.trim()
      const requiresOtherMaritalStatus =
        formData.maritalStatus === "Other" && !formData.maritalStatusOther.trim()
      const requiresOtherGotra = formData.gotra === "Other" && !formData.gotraOther.trim()
      const requiresOtherNadi = formData.nadi === "Other" && !formData.nadiOther.trim()
      const requiresOtherHeight = formData.height === "Other" && !formData.heightOther.trim()
      const requiresOtherWeight = formData.weight === "Other" && !formData.weightOther.trim()
      if (
        !formData.gender ||
        !formData.dateOfBirth ||
        !formData.onBehalf ||
        !formData.religion ||
        !formData.caste ||
        !formData.subCaste ||
        !formData.maritalStatus ||
        !formData.height ||
        !formData.weight ||
        requiresOtherReligion ||
        requiresOtherCaste ||
        requiresOtherSubCaste ||
        requiresOtherMaritalStatus ||
        requiresOtherGotra ||
        requiresOtherNadi ||
        requiresOtherHeight ||
        requiresOtherWeight
      ) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }
    }
    setCurrentStep((s) => s + 1)
  }

  const handlePrevious = () => setCurrentStep((s) => s - 1)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return // Prevent multiple submissions
    setSuccessMessage("")
    setErrorMessage("")

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match")
      return
    }

    if (!formData.agreeToTerms || !formData.agreeToPrivacy) {
      setErrorMessage("Please agree to Terms of Service and Privacy Policy")
      return
    }

    // Gender mapping: Male = 1, Female = 2, Others = 3
    const genderMap: Record<string, number> = {
      "1": 1, // Male
      "2": 2, // Female
      "3": 3, // Others
    }

    const religionValue =
      formData.religion === "Other" ? formData.religionOther.trim() : formData.religion.trim()
    const casteValue =
      formData.caste === "Other" ? formData.casteOther.trim() : formData.caste.trim()
    const subCasteValue =
      formData.subCaste === "Other" ? formData.subCasteOther.trim() : formData.subCaste.trim()
    const maritalStatusValue =
      formData.maritalStatus === "Other"
        ? formData.maritalStatusOther.trim()
        : formData.maritalStatus.trim()
    const gotraValue = formData.gotra === "Other" ? formData.gotraOther.trim() : formData.gotra.trim()
    const nadiValue = formData.nadi === "Other" ? formData.nadiOther.trim() : formData.nadi.trim()
    const heightValue =
      formData.height === "Other" ? formData.heightOther.trim() : formData.height.trim()
    const weightValue =
      formData.weight === "Other" ? formData.weightOther.trim() : formData.weight.trim()
    const heightId = heightValue && heightOptions.length ? heightOptions.find((h) => h.name === heightValue)?.id : undefined
    const weightId = weightValue && weightOptions.length ? weightOptions.find((w) => w.name === weightValue)?.id : undefined

    const payload: Record<string, unknown> = {
      first_name: formData.firstName.trim(),
      last_name: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      gender: genderMap[formData.gender] || parseInt(formData.gender) || 1,
      date_of_birth: formData.dateOfBirth,
      on_behalf: parseInt(formData.onBehalf) || formData.onBehalf,
      religion: religionValue,
      caste: casteValue,
      sub_caste: subCasteValue,
      gotra: gotraValue,
      nadi: nadiValue,
      marital_status: maritalStatusValue,
      height: heightValue,
      weight: weightValue,
    }
    if (heightId != null) payload.height_id = heightId
    if (weightId != null) payload.weight_id = weightId

    try {
      setIsSubmitting(true)
      setErrorMessage("")

      const res = await fetch("/api/proxy/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      let data: Record<string, unknown> = {}
      try {
        const raw = await res.json()
        data = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {}
      } catch {
        setErrorMessage("Invalid response from server. Please try again.")
        return
      }

      if (res.ok && (data.result === true || data.status === true)) {
        setSuccessMessage("Registration successful! Logging you in...")
        setErrorMessage("")

        const emailOrPhone = formData.email.trim() || formData.phone.trim()
        const password = formData.password

        const signupToken = (data.access_token ?? data.token) as string | undefined
        const signupUser = data.user ?? (data.data as Record<string, unknown> | undefined)?.user

        if (signupToken && signupUser && typeof signupToken === "string") {
          login(signupToken, signupUser as Record<string, unknown>)
          router.push("/my-account")
          return
        }

        if (emailOrPhone && password) {
          try {
            const loginRes = await fetch("/api/proxy/signin", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                email_or_phone: emailOrPhone,
                password,
              }),
            })

            const loginData = await loginRes.json()

            if (loginRes.ok && loginData.result) {
              login(loginData.access_token, loginData.user)
              router.push("/my-account")
              return
            }
          } catch (loginErr) {
            console.error("Auto login error:", loginErr)
          }
        }

        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          password: "",
          confirmPassword: "",
          gender: "",
          dateOfBirth: "",
          onBehalf: "",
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
          height: "",
          heightOther: "",
          weight: "",
          weightOther: "",
          agreeToTerms: false,
          agreeToPrivacy: false,
        })
        setCurrentStep(1)
        setSuccessMessage("Registration successful! Please log in to continue.")
        setTimeout(() => {
          router.push("/login")
        }, 1200)
      } else {
        const msg = data.message ?? data.error
        setErrorMessage(
          typeof msg === "string" ? msg : Array.isArray(msg) ? msg.join(" ") : "Registration failed. Please try again."
        )
      }
    } catch (err: unknown) {
      console.error("Registration error:", err)
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again."
      const isNetworkError =
        message === "Failed to fetch" ||
        message.toLowerCase().includes("network") ||
        (err instanceof TypeError && message.toLowerCase().includes("fetch"))
      setErrorMessage(
        isNetworkError
          ? "Cannot reach the server. Please check your internet connection and that the backend is running, then try again."
          : message
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStep1 = () => (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <Label className="text-sm sm:text-base">First Name</Label>
        <Input
          value={formData.firstName}
          onChange={(e) => handleChange("firstName", e.target.value)}
          placeholder="Enter your first name"
          className="w-full h-11 sm:h-12 text-sm sm:text-base"
          required
        />
      </div>
      <div>
        <Label className="text-sm sm:text-base">Last Name</Label>
        <Input
          value={formData.lastName}
          onChange={(e) => handleChange("lastName", e.target.value)}
          placeholder="Enter your last name"
          className="w-full h-11 sm:h-12 text-sm sm:text-base"
          required
        />
      </div>
      <div>
        <Label className="text-sm sm:text-base">Email</Label>
        <Input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          placeholder="you@example.com"
          className="w-full h-11 sm:h-12 text-sm sm:text-base"
          required
        />
      </div>
      <div>
        <Label className="text-sm sm:text-base">Phone</Label>
        <Input
          type="tel"
          value={formData.phone}
          onChange={(e) => handleChange("phone", e.target.value)}
          placeholder="e.g. 9876543210"
          className="w-full h-11 sm:h-12 text-sm sm:text-base"
          required
        />
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <Label className="text-sm sm:text-base">Password</Label>
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={(e) => handleChange("password", e.target.value)}
            placeholder="Create a password"
            className="w-full h-11 sm:h-12 pr-11 sm:pr-12 text-sm sm:text-base"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2"
          >
            {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>
      <div>
        <Label className="text-sm sm:text-base">Confirm Password</Label>
        <div className="relative">
          <Input
            type={showConfirmPassword ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={(e) => handleChange("confirmPassword", e.target.value)}
            placeholder="Re-enter password"
            className="w-full h-11 sm:h-12 pr-11 sm:pr-12 text-sm sm:text-base"
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2"
          >
            {showConfirmPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="w-full space-y-3 sm:space-y-4">
      <div>
        <Label className="text-sm sm:text-base">Gender</Label>
        <Select onValueChange={(value) => handleChange("gender", value)} value={formData.gender}>
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            {(genderOptions.length ? genderOptions : [{ id: 1, name: "Male" }, { id: 2, name: "Female" }, { id: 3, name: "Other" }]).map((g) => (
              <SelectItem key={g.id} value={String(g.id)}>{g.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label className="text-sm sm:text-base">Date of Birth</Label>
        <Input
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => handleChange("dateOfBirth", e.target.value)}
          className="w-full h-11 sm:h-12 text-sm sm:text-base"
          required
        />
      </div>
      <div>
        <Label className="text-sm sm:text-base">Profile Created For</Label>
        {loadingOnBehalf ? (
          <div className="h-11 sm:h-12 flex items-center justify-center text-sm text-gray-500">
            Loading options...
          </div>
        ) : (
          <Select onValueChange={(value) => handleChange("onBehalf", value)} value={formData.onBehalf}>
            <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent position="popper" className="z-[100]">
              {(onBehalfOptions.length > 0 ? onBehalfOptions : ON_BEHALF_FALLBACK).map((option) => (
                <SelectItem key={option.id} value={String(option.id)}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div>
        <Label className="text-sm sm:text-base">Religion</Label>
        <Select
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              religion: value,
              religionOther: value === "Other" ? prev.religionOther : "",
              caste: "",
              casteOther: "",
              subCaste: "",
              subCasteOther: "",
              gotra: "",
              gotraOther: "",
              nadi: "",
              nadiOther: "",
            }))
          }
          value={formData.religion}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select religion" />
          </SelectTrigger>
          <SelectContent>
            {(religionOptions.length ? religionOptions.map((r) => r.name) : RELIGIONS).map((religion) => (
              <SelectItem key={religion} value={religion}>
                {religion}
              </SelectItem>
            ))}
            {religionOptions.length > 0 && !religionOptions.some((r) => r.name === "Other") && (
              <SelectItem value="Other">Other</SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>
      {formData.religion === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Religion</Label>
          <Input
            value={formData.religionOther}
            onChange={(e) => handleChange("religionOther", e.target.value)}
            placeholder="Enter your religion"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Caste</Label>
        <Select
          onValueChange={(value) => {
            setFormData((prev) => ({
              ...prev,
              caste: value,
              casteOther: value === "Other" ? prev.casteOther : "",
              subCaste: "",
              subCasteOther: "",
              gotra: "",
              gotraOther: "",
              nadi: "",
              nadiOther: "",
            }))
          }}
          value={formData.caste}
          disabled={!formData.religion || formData.religion === "Other"}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder={formData.religion ? "Select caste" : "Select religion first"} />
          </SelectTrigger>
          <SelectContent position="popper" className="z-[100]">
            {(() => {
              const options =
                casteOptions.length > 0
                  ? casteOptions
                  : formData.religion && formData.religion !== "Other"
                    ? CASTES.map((name, i) => ({ id: i + 1, name }))
                    : []
              return (
                <>
                  {options.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                  {options.length > 0 && !options.some((c) => c.name === "Other") && (
                    <SelectItem value="Other">Other</SelectItem>
                  )}
                </>
              )
            })()}
          </SelectContent>
        </Select>
      </div>
      {formData.caste === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Caste</Label>
          <Input
            value={formData.casteOther}
            onChange={(e) => handleChange("casteOther", e.target.value)}
            placeholder="Enter your caste"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Sub-caste</Label>
        <Select
          onValueChange={(value) => {
            setFormData((prev) => ({
              ...prev,
              subCaste: value,
              subCasteOther: value === "Other" ? prev.subCasteOther : "",
            }))
          }}
          value={formData.subCaste}
          disabled={!formData.caste || formData.caste === "Other"}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder={formData.caste ? "Select sub-caste" : "Select caste first"} />
          </SelectTrigger>
          <SelectContent position="popper" className="z-[100]">
            {(() => {
              const options =
                subCasteOptions.length > 0
                  ? subCasteOptions
                  : formData.caste && formData.caste !== "Other" && CASTE_SUBCASTE_MAP[formData.caste]
                    ? (CASTE_SUBCASTE_MAP[formData.caste] || []).map((name, i) => ({ id: i + 1, name }))
                    : []
              return (
                <>
                  {options.map((s) => (
                    <SelectItem key={s.id} value={s.name}>
                      {s.name}
                    </SelectItem>
                  ))}
                  {options.length > 0 && !options.some((s) => s.name === "Other") && (
                    <SelectItem value="Other">Other</SelectItem>
                  )}
                </>
              )
            })()}
          </SelectContent>
        </Select>
      </div>
      {formData.subCaste === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Sub-caste</Label>
          <Input
            value={formData.subCasteOther}
            onChange={(e) => handleChange("subCasteOther", e.target.value)}
            placeholder="Enter your sub-caste"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Gotra</Label>
        <Select
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              gotra: value,
              gotraOther: value === "Other" ? prev.gotraOther : "",
            }))
          }
          value={formData.gotra}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select gotra" />
          </SelectTrigger>
          <SelectContent>
            {GOTRAS.map((gotra) => (
              <SelectItem key={gotra} value={gotra}>
                {gotra}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {formData.gotra === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Gotra</Label>
          <Input
            value={formData.gotraOther}
            onChange={(e) => handleChange("gotraOther", e.target.value)}
            placeholder="Enter your gotra"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Nadi</Label>
        <Select
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              nadi: value,
              nadiOther: value === "Other" ? prev.nadiOther : "",
            }))
          }
          value={formData.nadi}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select nadi" />
          </SelectTrigger>
          <SelectContent>
            {NADIS.map((nadi) => (
              <SelectItem key={nadi} value={nadi}>
                {nadi}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {formData.nadi === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Nadi</Label>
          <Input
            value={formData.nadiOther}
            onChange={(e) => handleChange("nadiOther", e.target.value)}
            placeholder="Enter your nadi"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Marital Status</Label>
        <Select
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              maritalStatus: value,
              maritalStatusOther: value === "Other" ? prev.maritalStatusOther : "",
            }))
          }
          value={formData.maritalStatus}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select marital status" />
          </SelectTrigger>
          <SelectContent>
            {(maritalStatusOptions.length ? maritalStatusOptions.map((m) => m.name) : MARITAL_STATUS_OPTIONS).map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {formData.maritalStatus === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Marital Status</Label>
          <Input
            value={formData.maritalStatusOther}
            onChange={(e) => handleChange("maritalStatusOther", e.target.value)}
            placeholder="Enter your marital status"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Height</Label>
        <Select
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              height: value,
              heightOther: value === "Other" ? prev.heightOther : "",
            }))
          }
          value={formData.height}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select height" />
          </SelectTrigger>
          <SelectContent>
            {heightOptions.length
              ? heightOptions.map((h) => (
                  <SelectItem key={h.id} value={h.name}>
                    {h.name}
                  </SelectItem>
                ))
              : HEIGHT_OPTIONS.map((height) => (
                  <SelectItem key={height} value={height}>
                    {height}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      </div>
      {formData.height === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Height</Label>
          <Input
            type="text"
            value={formData.heightOther}
            onChange={(e) => handleChange("heightOther", e.target.value)}
            placeholder="Enter your height"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div>
        <Label className="text-sm sm:text-base">Weight</Label>
        <Select
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              weight: value,
              weightOther: value === "Other" ? prev.weightOther : "",
            }))
          }
          value={formData.weight}
        >
          <SelectTrigger className="w-full h-11 sm:h-12 text-sm sm:text-base">
            <SelectValue placeholder="Select weight" />
          </SelectTrigger>
          <SelectContent>
            {weightOptions.length
              ? weightOptions.map((w) => (
                  <SelectItem key={w.id} value={w.name}>
                    {w.name}
                  </SelectItem>
                ))
              : WEIGHT_OPTIONS.map((weight) => (
                  <SelectItem key={weight} value={weight}>
                    {weight}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      </div>
      {formData.weight === "Other" && (
        <div>
          <Label className="text-sm sm:text-base">Other Weight</Label>
          <Input
            type="text"
            value={formData.weightOther}
            onChange={(e) => handleChange("weightOther", e.target.value)}
            placeholder="Enter your weight"
            className="w-full h-11 sm:h-12 text-sm sm:text-base"
            required
          />
        </div>
      )}
      <div className="flex items-start space-x-2">
        <Checkbox
          checked={formData.agreeToTerms}
          onCheckedChange={(checked) => handleChange("agreeToTerms", !!checked)}
          className="mt-1"
        />
        <Label className="text-xs sm:text-sm text-gray-700 leading-relaxed">I agree to the Terms of Service</Label>
      </div>
      <div className="flex items-start space-x-2">
        <Checkbox
          checked={formData.agreeToPrivacy}
          onCheckedChange={(checked) => handleChange("agreeToPrivacy", !!checked)}
          className="mt-1"
        />
        <Label className="text-xs sm:text-sm text-gray-700 leading-relaxed">I agree to the Privacy Policy</Label>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center p-4 sm:p-6">
      <Navbar />
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-6 lg:gap-8 items-center pt-20 sm:pt-24">
        <div className="w-full max-w-md mx-auto">
          <Card className="shadow-2xl border-0">
            <CardHeader className="space-y-3 sm:space-y-4 text-center px-4 sm:px-6 pt-6 sm:pt-8">
              <div className="lg:hidden flex items-center justify-center gap-2 mb-3 sm:mb-4">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500" />
                <span className="text-lg sm:text-xl font-bold text-gray-900">MatrimonyHub</span>
              </div>
              <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900">Create Account</CardTitle>
              <CardDescription className="text-gray-600 text-sm sm:text-base">
                Step {currentStep} of 3 –{" "}
                {currentStep === 1
                  ? "Basic Information"
                  : currentStep === 2
                  ? "Set Password"
                  : "Other Details"}
              </CardDescription>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-rose-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / 3) * 100}%` }}
                />
              </div>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-6 sm:pb-8">
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}

                {successMessage && (
                  <p className="text-green-600 font-medium text-center text-sm sm:text-base">{successMessage}</p>
                )}
                {errorMessage && (
                  <p className="text-red-600 font-medium text-center text-sm sm:text-base">{errorMessage}</p>
                )}

                <div className="flex gap-3 sm:gap-4">
                  {currentStep > 1 && (
                    <Button type="button" variant="outline" onClick={handlePrevious} className="flex-1 h-10 sm:h-11 text-sm sm:text-base">
                      Previous
                    </Button>
                  )}
                  {currentStep < 3 ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      className="flex-1 h-10 sm:h-11 bg-rose-500 text-white hover:bg-rose-600 text-sm sm:text-base"
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      className="flex-1 h-10 sm:h-11 bg-rose-500 text-white hover:bg-rose-600 text-sm sm:text-base"
                      disabled={!formData.agreeToTerms || !formData.agreeToPrivacy || isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Create Account"}
                    </Button>
                  )}
                </div>

                <div className="text-center mt-3 sm:mt-4">
                  <span className="text-gray-600 text-xs sm:text-sm">Already have an account? </span>
                  <Link href="/login" className="text-rose-500 hover:text-rose-600 font-medium text-xs sm:text-sm">
                    Sign in
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
