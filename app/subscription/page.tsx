"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Star, Crown, Zap, Heart, Loader2 } from 'lucide-react'
import Link from "next/link"
import Image from "next/image"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { useAuth } from "@/app/Context/AuthContext"
import { useToast } from "@/hooks/use-toast"

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string
      amount: number
      order_id: string
      currency: string
      name: string
      description: string
      prefill?: { name?: string; email?: string; contact?: string }
      theme?: { color: string }
      handler: (response: { razorpay_payment_id: string; razorpay_order_id: string }) => void
    }) => { open: () => void }
  }
}

interface Package {
  package_id: number
  name: string
  description: string
  price: number
  price_text: string
  validity: number
  features: string[]
  limitations?: string[]
}

export default function SubscriptionPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  // All hooks are now inside the component
  const [currentPackageId, setCurrentPackageId] = useState<number | null>(1)
  const [isPaying, setIsPaying] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [razorpayLoaded, setRazorpayLoaded] = useState(false)
  // Load Razorpay Checkout script (works in test mode with test keys)
  useEffect(() => {
    if (typeof window === 'undefined' || document.getElementById('razorpay-checkout-script')) return
    const script = document.createElement('script')
    script.id = 'razorpay-checkout-script'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => setRazorpayLoaded(true)
    document.body.appendChild(script)
    return () => {
      document.getElementById('razorpay-checkout-script')?.remove()
    }
  }, [])

  // Only two plans: Free and Gold
  const packages: Package[] = [
    {
      package_id: 1,
      name: "Free",
      description: "Enjoy basic features free for 3 months.",
      price: 0,
      price_text: "Free",
      validity: 90,
      features: [
        "Express Interest – 100",
        "Photo Gallery – 100",
        "Profile Viewers – 100",
        "Profile Image View – 100",
        "Gallery Image View – 100"
      ],
      limitations: [
        "No contact details access",
        "Limited to above numeric limits"
      ]
    },
    {
      package_id: 2,
      name: "Gold",
      description: "First 3 months free, then ₹551/year. Full premium access.",
      price: 551,
      price_text: "₹551",
      validity: 365,
      features: [
        "Express Interest – Unlimited",
        "Photo Gallery – Unlimited",
        "Contact Details Access – Yes",
        "Profile Viewers – Unlimited",
        "Profile Image View – Unlimited",
        "Gallery Image View – Unlimited",
        "Auto Profile Match – Enabled (matches you with profiles based on preferences; applies to Gold users only)"
      ]
    }
  ]

  const getPackageIcon = (packageId: number) => {
    if (packageId === 1) return <Heart className="w-8 h-8 text-gray-500" />
    if (packageId === 2) return <Crown className="w-8 h-8 text-yellow-500" />
    return <Heart className="w-8 h-8 text-gray-500" />
  }

  const getPackageColor = (packageId: number) => {
    if (packageId === 1) return "gray"
    if (packageId === 2) return "yellow"
    return "gray"
  }

  const isCurrentPackage = (packageId: number) => {
    return currentPackageId === packageId
  }

  // Handle Free plan selection (no payment)
  // Optionally, call backend to save free plan selection
  const handleSelectPackage = (pkg: Package) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to select a package",
        variant: "destructive",
      })
      return
    }
    if (pkg.package_id === 1) {
      setCurrentPackageId(pkg.package_id)
      toast({
        title: "Free Plan Activated",
        description: `You are now on the Free plan.`,
      })
      // Optionally, call backend to save free plan selection
    }
  }

  // Razorpay payment for Gold plan (test mode with test keys from .env)
  const GOLD_PACKAGE_ID = 2
  const GOLD_AMOUNT_INR = 551

  const handleBuyGold = async () => {
    setErrorMsg(null)
    if (!user) {
      toast({ title: "Login Required", description: "Please login to buy a plan", variant: "destructive" })
      return
    }
    if (!razorpayLoaded || !window.Razorpay) {
      setErrorMsg("Razorpay is loading. Please try again in a moment.")
      toast({ title: "Not ready", description: "Payment gateway is loading. Try again.", variant: "destructive" })
      return
    }
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (!token) {
      toast({ title: "Login Required", description: "Please login again to continue.", variant: "destructive" })
      return
    }
    setIsPaying(true)
    try {
      const createRes = await fetch('/api/member/razorpay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ package_id: GOLD_PACKAGE_ID, amount: GOLD_AMOUNT_INR }),
      })
      const createText = await createRes.text()
      let createData: { result?: boolean; order_id?: string; key_id?: string; message?: string; amount?: number; currency?: string; demo_mode?: boolean } = {}
      try {
        createData = createText ? JSON.parse(createText) : {}
      } catch {
        createData = { result: false, message: 'Invalid response from server. Please try again.' }
      }
      if (!createData?.result || !createData?.order_id || !createData?.key_id) {
        const msg = createData?.message || 'Could not create order.'
        setErrorMsg(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        setIsPaying(false)
        return
      }
      const { order_id, key_id } = createData
      const isDemo = key_id === 'rzp_demo' || createData.demo_mode === true

      // Demo mode: no Razorpay popup, simulate success and verify on backend
      if (isDemo) {
        toast({ title: "Demo payment", description: "Completing demo payment..." })
        try {
          const verifyRes = await fetch('/api/member/razorpay/verify-payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              razorpay_payment_id: 'pay_demo_' + Date.now(),
              razorpay_order_id: order_id,
              package_id: GOLD_PACKAGE_ID,
              amount: GOLD_AMOUNT_INR,
            }),
          })
          const verifyText = await verifyRes.text()
          let verifyData: { result?: boolean; message?: string } = {}
          try {
            verifyData = verifyText ? JSON.parse(verifyText) : {}
          } catch {
            verifyData = { result: false, message: 'Invalid response from server.' }
          }
          if (verifyData?.result) {
            setCurrentPackageId(GOLD_PACKAGE_ID)
            toast({ title: "Demo payment successful!", description: "Gold plan activated. Redirecting..." })
            window.location.href = '/my-account?tab=subscription'
          } else {
            setErrorMsg(verifyData?.message || 'Verification failed.')
            toast({ title: "Error", description: verifyData?.message || "Verification failed.", variant: "destructive" })
          }
        } catch (e) {
          setErrorMsg('Verification request failed.')
          toast({ title: "Error", description: "Could not complete demo payment.", variant: "destructive" })
        }
        setIsPaying(false)
        return
      }

      const options = {
        key: key_id,
        amount: createData.amount,
        order_id,
        currency: createData.currency || 'INR',
        name: 'Hastmelap',
        description: 'Gold Plan – 1 year',
        prefill: { name: user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : undefined, email: user?.email || undefined },
        theme: { color: '#e11d48' },
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string }) => {
          try {
            const verifyRes = await fetch('/api/member/razorpay/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                package_id: GOLD_PACKAGE_ID,
                amount: GOLD_AMOUNT_INR,
              }),
            })
            const verifyText = await verifyRes.text()
            let verifyData: { result?: boolean; message?: string } = {}
            try {
              verifyData = verifyText ? JSON.parse(verifyText) : {}
            } catch {
              verifyData = { result: false, message: 'Invalid response from server.' }
            }
            if (verifyData?.result) {
              setCurrentPackageId(GOLD_PACKAGE_ID)
              toast({ title: "Payment Successful!", description: "Gold plan activated. Redirecting..." })
              window.location.href = '/my-account?tab=subscription'
            } else {
              setErrorMsg(verifyData?.message || 'Payment verification failed.')
              toast({ title: "Verification failed", description: verifyData?.message || "Please contact support.", variant: "destructive" })
            }
          } catch (e) {
            setErrorMsg('Verification request failed.')
            toast({ title: "Error", description: "Could not verify payment. Contact support with your payment ID.", variant: "destructive" })
          } finally {
            setIsPaying(false)
          }
        },
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', () => {
        setErrorMsg('Payment failed or was cancelled.')
        toast({ title: "Payment failed", description: "Payment failed or was cancelled.", variant: "destructive" })
        setIsPaying(false)
      })
      rzp.open()
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not start payment.'
      setErrorMsg(msg)
      toast({ title: "Error", description: msg, variant: "destructive" })
      setIsPaying(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-12 sm:pb-16 px-4 md:px-6 bg-gradient-to-r from-rose-500 to-purple-500">
        <div className="container mx-auto max-w-6xl text-center">
          <Badge className="bg-white/20 text-white hover:bg-white/30 mb-3 sm:mb-4 text-xs sm:text-sm px-3 py-1">Subscription Plans</Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 px-2">Choose Your Perfect Plan</h1>
          <p className="text-base sm:text-lg md:text-xl text-rose-100 mb-6 sm:mb-8 max-w-3xl mx-auto px-2">
            Unlock premium features and find your life partner faster with our carefully designed subscription plans.
          </p>
        </div>
      </section>

      {/* Packages Section */}
      <section className="py-12 sm:py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {packages.map((pkg) => {
              const isActive = isCurrentPackage(pkg.package_id)
              const isDefault = pkg.package_id === 1
              const icon = getPackageIcon(pkg.package_id)
              const color = getPackageColor(pkg.package_id)
              return (
                <Card
                  key={pkg.package_id}
                  className={`relative overflow-hidden hover:shadow-2xl transition-all duration-300 ${
                    isActive ? "ring-2 ring-rose-500 scale-105" : ""
                  } ${isDefault ? "border-2 border-gray-300" : ""}`}
                >
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 bg-rose-500 text-white text-center py-2 text-sm font-medium z-10">
                      {isDefault ? "Default Plan" : "Active Plan"}
                    </div>
                  )}
                  <CardHeader className={`text-center ${isActive ? "pt-10 sm:pt-12" : "pt-4 sm:pt-6"} px-4 sm:px-6`}>
                    <div className="mx-auto mb-3 sm:mb-4 p-2 sm:p-3 bg-gray-50 rounded-full w-fit">{icon}</div>
                    <CardTitle className="text-xl sm:text-2xl font-bold capitalize">{pkg.name}</CardTitle>
                    <div className="space-y-2 mt-2">
                      <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                        {pkg.price_text}
                        <span className="text-base sm:text-lg font-normal text-gray-600">{pkg.package_id === 1 ? "/3 months" : "/year"}</span>
                      </div>
                      <CardDescription className="text-gray-600 text-sm">
                        {pkg.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6 pb-4 sm:pb-6">
                    <div className="space-y-2 sm:space-y-3">
                      {pkg.features.map((feature, idx) => {
                        const parenMatch = feature.match(/^(.*)\(([^)]+)\)\s*$/)
                        const numberMatch = feature.match(/^(.*?)(\d+)\s*$/)
                        const label = (parenMatch?.[1] || numberMatch?.[1] || feature).trim()
                        const badgeText = (parenMatch?.[2] || numberMatch?.[2] || "Included").trim()
                        const lowerBadge = badgeText.toLowerCase()
                        const isNumber = /^\d+$/.test(badgeText)
                        const badgeClass = lowerBadge === "unlimited"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : isNumber
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-gray-100 text-gray-700 border-gray-200"

                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0" />
                              <span className="text-gray-700 text-sm sm:text-base truncate">{label}</span>
                            </div>
                            <Badge className={`border text-xs sm:text-sm font-semibold tabular-nums ${badgeClass}`}>
                              {badgeText}
                            </Badge>
                          </div>
                        )
                      })}
                    </div>
                    {pkg.limitations && (
                      <div className="border-t pt-4">
                        <p className="text-sm font-medium text-gray-500 mb-2">Limitations:</p>
                        <div className="space-y-2">
                          {pkg.limitations.map((lim, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                              </div>
                              <span className="text-gray-500 text-sm">{lim}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Gold plan: Razorpay (test mode); Free plan: normal button */}
                    {pkg.package_id === 2 ? (
                      <>
                        <Button
                          onClick={handleBuyGold}
                          className="w-full h-11 sm:h-12 font-semibold text-sm sm:text-base bg-yellow-500 hover:bg-yellow-600 text-white"
                          disabled={isActive || isPaying}
                        >
                          {isActive ? "Current Plan" : isPaying ? "Opening Razorpay…" : "Buy Gold (Razorpay)"}
                        </Button>
                        <p className="text-xs text-gray-500 mt-2">No Razorpay keys? Demo payment will activate the plan. With keys: use test card 4111 1111 1111 1111 or UPI success@razorpay.</p>
                        <p className="text-xs text-amber-600 mt-1">Payment needs the backend running: in the <code className="bg-gray-100 px-1 rounded">admin</code> folder run <code className="bg-gray-100 px-1 rounded">php artisan serve</code> (default: http://localhost:8000).</p>
                        {errorMsg && <div className="text-red-500 mt-2 text-sm">{errorMsg}</div>}
                      </>
                    ) : (
                      <Button
                        onClick={() => handleSelectPackage(pkg)}
                        className={`w-full h-11 sm:h-12 font-semibold text-sm sm:text-base bg-gray-500 hover:bg-gray-600 text-white`}
                        disabled={isActive}
                      >
                        {isActive ? "Current Plan" : `Choose ${pkg.name}`}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )})}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 sm:py-20 bg-gray-50 px-4 md:px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardContent className="p-4 sm:p-6">
                <h3 className="font-semibold text-base sm:text-lg mb-2">Can I upgrade or downgrade my plan anytime?</h3>
                <p className="text-gray-600 text-sm sm:text-base">
                  Yes, you can upgrade or downgrade your subscription plan at any time. The changes will be reflected
                  immediately in your account.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 sm:p-6">
                <h3 className="font-semibold text-base sm:text-lg mb-2">What payment methods do you accept?</h3>
                <p className="text-gray-600 text-sm sm:text-base">
                  We accept all major credit cards, debit cards, UPI, net banking, and digital wallets for your
                  convenience.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 sm:p-6">
                <h3 className="font-semibold text-base sm:text-lg mb-2">Is there a refund policy?</h3>
                <p className="text-gray-600 text-sm sm:text-base">
                  We offer a 7-day money-back guarantee if you're not satisfied with our premium services. Terms and
                  conditions apply.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-12 sm:py-20 bg-gradient-to-r from-blue-500 to-purple-500">
          <div className="container mx-auto max-w-4xl px-4 md:px-6 text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 sm:mb-6">Ready to Find Your Perfect Match?</h2>
            <p className="text-base sm:text-lg md:text-xl text-blue-100 mb-6 sm:mb-8">
              Join thousands of success stories. Upgrade to premium and start your journey today!
            </p>
            <Button asChild size="lg" className="bg-white text-blue-500 hover:bg-gray-100 px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base">
              <Link href="/register">Start Free Trial</Link>
            </Button>
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}
