import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { QUICK_LINKS, SERVICES_LINKS, LEGAL_LINKS } from "@/lib/site-links"

const SITE_LINKS = [
  ...QUICK_LINKS,
  { href: "/register", label: "Register" },
  { href: "/login", label: "Sign In" },
  ...SERVICES_LINKS,
  ...LEGAL_LINKS,
]

export default function SitemapPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <section className="pt-20 pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>Sitemap</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {SITE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-rose-600 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
      <Footer />
    </div>
  )
}
