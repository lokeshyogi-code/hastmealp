"use client"

import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { Smartphone } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/app/Context/AuthContext"

export default function MobileAppComingSoonPage() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <section className="pt-24 pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center">
            <Smartphone className="w-8 h-8 text-rose-500" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Mobile App Coming Soon</h1>
          <p className="text-gray-600 text-base sm:text-lg mb-8">
            We are building a faster, smoother, and more personal mobile experience. Stay tuned!
          </p>
          {!user && (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild className="bg-rose-500 hover:bg-rose-600 text-white">
                <Link href="/register">Register Free</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/matches">Browse Matches</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
