import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <section className="pt-20 pb-16 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>Terms of Service</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p className="text-gray-600">
                By using Hastmelap, you agree to our terms of service. Please read our Privacy Policy for information on how we handle your data. For full terms and conditions, contact us at support@hastmelap.com.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
      <Footer />
    </div>
  )
}
