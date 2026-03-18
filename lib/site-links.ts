/**
 * Central list of site routes used in Footer Quick Links and legal links.
 * Only include paths that have a corresponding page in the app router to avoid 404s.
 */

export const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/matches", label: "Browse Matches" },
  { href: "/success-stories", label: "Success Stories" },
  { href: "/help", label: "Help Center" },
  { href: "/contact", label: "Contact Us" },
  { href: "/mobile-app", label: "Mobile App" },
] as const

export const SERVICES_LINKS = [
  { href: "/subscription", label: "Premium Membership" },
] as const

export const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/sitemap", label: "Sitemap" },
] as const
