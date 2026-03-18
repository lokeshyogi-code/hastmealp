"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, CheckCircle, XCircle, Loader2, ArrowRight, Headphones } from "lucide-react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    category: "",
    message: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setSubmitStatus("idle")
    setStatusMessage("")

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      subject: formData.subject,
      category: formData.category,
      message: formData.message,
    }

    try {
      const response = await fetch("/api/proxy/contactus", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (response.ok && data?.result !== false) {
        setSubmitStatus("success")
        setStatusMessage(data?.message || "Your message has been sent successfully! We will get back to you within 24 hours.")
        setFormData({ name: "", email: "", phone: "", subject: "", category: "", message: "" })
      } else {
        setSubmitStatus("error")
        setStatusMessage(data?.message || "Something went wrong. Please try again later.")
      }
    } catch (error) {
      console.error("Contact form error:", error)
      setSubmitStatus("error")
      setStatusMessage("Network error. Please check your connection and try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const contactChannels = [
    {
      icon: Phone,
      title: "Call us",
      lines: ["+91 1800-123-4567", "+91 44-1234-5678"],
      meta: "Mon–Sun, 9 AM – 9 PM",
      href: "tel:+9118001234567",
    },
    {
      icon: Mail,
      title: "Email us",
      lines: ["support@hastmelap.com", "help@hastmelap.com"],
      meta: "Reply within 24 hours",
      href: "mailto:support@hastmelap.com",
    },
    {
      icon: MessageCircle,
      title: "Live chat",
      lines: ["Chat on website", "Instant support"],
      meta: "24/7",
      href: null,
    },
  ]

  const whyContact = [
    "Account or profile help",
    "Safety and privacy concerns",
    "Billing and subscription queries",
    "Feedback and suggestions",
    "Partnership inquiries",
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero — brand gradient, clear CTA */}
      <section className="relative pt-24 pb-16 px-4 md:px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#800000] via-[#B22222] to-[#CD5C5C]" />
        <div className="absolute inset-0 bg-black/10" />
        <div className="container mx-auto max-w-4xl relative z-10 text-center">
          <p className="text-white/90 text-sm font-semibold tracking-widest uppercase mb-3">Contact Us</p>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-4 drop-shadow-sm">
            We&apos;d love to hear from you
          </h1>
          <p className="text-lg text-white/95 max-w-2xl mx-auto leading-relaxed">
            Have a question or need help? Reach out via phone, email, or the form below. We typically respond within 24 hours.
          </p>
        </div>
      </section>

      {/* Contact channels — 3 cards, tappable */}
      <section className="py-10 px-4 md:px-6 -mt-6">
        <div className="container mx-auto max-w-5xl">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {contactChannels.map((channel, index) => {
              const Icon = channel.icon
              const Wrapper = channel.href ? "a" : "div"
              const wrapperProps = channel.href
                ? { href: channel.href, className: "block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 rounded-2xl" }
                : { className: "block h-full" }
              return (
                <Wrapper key={index} {...wrapperProps}>
                  <Card className="h-full border border-gray-200 bg-white shadow-sm hover:shadow-lg hover:border-rose-200 transition-all duration-200 rounded-2xl overflow-hidden group">
                    <CardContent className="p-5 md:p-6">
                      <div className="inline-flex p-3 rounded-xl bg-rose-50 text-rose-600 mb-4 group-hover:bg-rose-100 transition-colors">
                        <Icon className="w-6 h-6" aria-hidden />
                      </div>
                      <h3 className="font-semibold text-gray-900 text-lg mb-2">{channel.title}</h3>
                      <ul className="space-y-1 mb-3">
                        {channel.lines.map((line, i) => (
                          <li key={i} className="text-gray-600 text-sm">
                            {line}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-gray-500">{channel.meta}</p>
                      {channel.href && (
                        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-rose-600 group-hover:gap-2 transition-all">
                          Contact <ArrowRight className="w-4 h-4" />
                        </span>
                      )}
                    </CardContent>
                  </Card>
                </Wrapper>
              )
            })}
          </div>
        </div>
      </section>

      {/* Form + sidebar */}
      <section className="py-8 md:py-14 px-4 md:px-6 pb-16">
        <div className="container mx-auto max-w-5xl">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Form */}
            <div className="lg:col-span-7">
              <Card className="border border-gray-200 bg-white shadow-md rounded-2xl overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
                      <Headphones className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                        Send a message
                      </h2>
                      <p className="text-gray-500 text-sm mt-0.5">
                        We&apos;ll reply within 24 hours on business days.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="contact-name" className="text-gray-700 font-medium text-sm">
                          Full name <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="contact-name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. Priya Sharma"
                          required
                          className="h-11 rounded-lg border-gray-200 focus-visible:ring-rose-500 focus-visible:border-rose-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-email" className="text-gray-700 font-medium text-sm">
                          Email <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="contact-email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="you@example.com"
                          required
                          className="h-11 rounded-lg border-gray-200 focus-visible:ring-rose-500 focus-visible:border-rose-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-phone" className="text-gray-700 font-medium text-sm">
                        Phone
                      </Label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="h-11 rounded-lg border-gray-200 focus-visible:ring-rose-500 focus-visible:border-rose-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-700 font-medium text-sm">
                        Category <span className="text-rose-500">*</span>
                      </Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                      >
                        <SelectTrigger className="h-11 rounded-lg border-gray-200 focus:ring-rose-500 focus:border-rose-500">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Inquiry</SelectItem>
                          <SelectItem value="technical">Technical Support</SelectItem>
                          <SelectItem value="billing">Billing & Subscriptions</SelectItem>
                          <SelectItem value="safety">Safety & Privacy</SelectItem>
                          <SelectItem value="feedback">Feedback & Suggestions</SelectItem>
                          <SelectItem value="partnership">Business Partnership</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-subject" className="text-gray-700 font-medium text-sm">
                        Subject <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="contact-subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Brief description of your inquiry"
                        required
                        className="h-11 rounded-lg border-gray-200 focus-visible:ring-rose-500 focus-visible:border-rose-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-message" className="text-gray-700 font-medium text-sm">
                        Message <span className="text-rose-500">*</span>
                      </Label>
                      <Textarea
                        id="contact-message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Share the details of your inquiry..."
                        rows={5}
                        required
                        className="resize-none rounded-lg border-gray-200 focus-visible:ring-rose-500 focus-visible:border-rose-500 min-h-[130px]"
                      />
                    </div>

                    {submitStatus === "success" && (
                      <div
                        className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800"
                        role="alert"
                      >
                        <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
                        <p className="text-sm font-medium">{statusMessage}</p>
                      </div>
                    )}
                    {submitStatus === "error" && (
                      <div
                        className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800"
                        role="alert"
                      >
                        <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                        <p className="text-sm font-medium">{statusMessage}</p>
                      </div>
                    )}

                    <Button
                      type="submit"
                      size="lg"
                      disabled={isLoading}
                      className="w-full sm:w-auto min-w-[200px] h-12 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-md hover:shadow-lg transition-all"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" aria-hidden />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" aria-hidden />
                          Send message
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="border border-gray-200 bg-white shadow-sm rounded-2xl overflow-hidden">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 text-lg mb-4 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-rose-500" />
                    Why contact us?
                  </h3>
                  <ul className="space-y-3">
                    {whyContact.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-600 text-sm">
                        <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-xs font-medium shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <div className="rounded-2xl bg-rose-50/80 border border-rose-100 p-5">
                <div className="flex gap-3">
                  <Clock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Response time</p>
                    <p className="text-gray-600 text-sm mt-1">
                      We aim to reply within 24 hours on business days. For urgent safety issues, please call our helpline.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 text-sm">Office</p>
                  <p className="text-gray-600 text-sm mt-1">
                    Visit our help center for FAQs and guides before writing — you might find an instant answer.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
