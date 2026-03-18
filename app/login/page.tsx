"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff, Heart, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useAuth } from "@/app/Context/AuthContext"

// ✅ Sheet (popup) import
// import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch from browser extensions (e.g. password managers adding fdprocessedid to inputs)
  useEffect(() => setMounted(true), [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    const payload = {
      email_or_phone: formData.email,
      password: formData.password,
    }
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
    }

    try {
      let res = await fetch("/api/proxy/signin", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      })
      // If proxy 404 (e.g. static export), try backend directly (backend path: /api/signin)
      if (res.status === 404) {
        res = await fetch("https://matrimonial.aaravega.in/api/signin", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        })
      }

      const data = await res.json()
      setLoading(false)

      if (res.ok && data.result) {
        setSuccess("Login successful!")

        // ✅ Update AuthContext (this will also save to localStorage and trigger navbar update)
        login(data.access_token, data.user)

        // ✅ Check if there's a redirect URL stored (e.g., from View Profile)
        const redirectUrl = sessionStorage.getItem("redirectAfterLogin")
        if (redirectUrl) {
          sessionStorage.removeItem("redirectAfterLogin")
          setTimeout(() => {
            router.push(redirectUrl)
          }, 300)
        } else {
          // ✅ Small delay to ensure state updates, then redirect
          setTimeout(() => {
            router.push("/my-account")
          }, 300)
        }
      } else {
        setError(data.message || "Login failed")
      }
    } catch (err) {
      console.error(err)
      setLoading(false)
      setError("Something went wrong, please try again.")
    }
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-6 lg:gap-8 items-center">
        {/* Left Side */}
        <div className="hidden lg:block space-y-6 lg:space-y-8">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 text-rose-500 hover:text-rose-600">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
            <div className="flex items-center gap-2">
              <img
                width={250}
                src="https://i.ibb.co/1YzqyNQv/Screenshot-2025-08-06-173634-removebg-preview.png"
                alt=""
              />
            </div>
          </div>
          <div className="space-y-6">
            <h1 className="text-4xl font-bold text-gray-900">Welcome Back!</h1>
            <p className="text-xl text-gray-600">
              Sign in to continue your journey to find your perfect life partner.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">✓</span>
                </div>
                <span className="text-gray-700">Access your personalized matches</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">✓</span>
                </div>
                <span className="text-gray-700">Connect with verified profiles</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">✓</span>
                </div>
                <span className="text-gray-700">Secure and private messaging</span>
              </div>
            </div>
          </div>
          <div className="relative w-full" style={{ aspectRatio: "500/400" }}>
            <Image
              src="/happy-couple-login.png"
              alt="Happy Couple"
              fill
              className="rounded-2xl shadow-lg object-contain"
              priority
              sizes="(max-width: 1024px) 0px, 500px"
            />
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full max-w-md mx-auto">
          <Card className="shadow-2xl border-0">
            <CardHeader className="space-y-3 sm:space-y-4 text-center px-4 sm:px-6 pt-6 sm:pt-8">
              <div className="lg:hidden flex items-center justify-center gap-2 mb-3 sm:mb-4">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-rose-500" />
                <span className="text-lg sm:text-xl font-bold text-gray-900">MatrimonyHub</span>
              </div>
              <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900">Sign In</CardTitle>
              <CardDescription className="text-gray-600 text-sm sm:text-base">
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-6 sm:pb-8">
              {!mounted ? (
                <div className="space-y-4 sm:space-y-6 animate-pulse" aria-hidden="true">
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-gray-200 rounded" />
                    <div className="h-12 bg-gray-200 rounded" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-20 bg-gray-200 rounded" />
                    <div className="h-12 bg-gray-200 rounded" />
                  </div>
                  <div className="h-12 bg-gray-200 rounded w-full" />
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm sm:text-base">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-11 sm:h-12 text-sm sm:text-base"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm sm:text-base">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="h-11 sm:h-12 pr-11 sm:pr-12 text-sm sm:text-base"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-500 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-xs sm:text-sm">
                      {error}
                    </div>
                  )}
                  {success && (
                    <div className="bg-green-500 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-xs sm:text-sm">
                      {success}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="remember"
                        checked={formData.rememberMe}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, rememberMe: checked as boolean })
                        }
                      />
                      <Label htmlFor="remember" className="text-xs sm:text-sm text-gray-600">
                        Remember me
                      </Label>
                    </div>
                    <Link
                      href="/forgot-password"
                      className="text-xs sm:text-sm text-rose-500 hover:text-rose-600"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 sm:h-12 bg-rose-500 hover:bg-rose-600 text-white font-medium text-sm sm:text-base"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>

                  <p className="text-center text-sm text-gray-600">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/register"
                      className="font-medium text-rose-500 hover:text-rose-600"
                    >
                      Sign up
                    </Link>
                  </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ✅ Slide-in Popup */}
      {/* <Sheet open={popupOpen} onOpenChange={setPopupOpen}>
        <SheetContent side="right" className="w-[350px] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle>🎉 Welcome Back</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <p className="text-gray-700">You have successfully logged in!</p>
            <Button className="w-full" onClick={() => setPopupOpen(false)}>
              Continue
            </Button>
          </div>
        </SheetContent>
      </Sheet> */}
    </div>
  )
}
