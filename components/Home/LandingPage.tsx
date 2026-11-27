import HeroMain from "@/components/landing/hero-main";
import Footer from "@/components/landing/footer";
import Features from "@/components/landing/features";
import Steps from "@/components/landing/steps";
import Testimonials from "@/components/landing/testimonials";
import Faq from "@/components/landing/faq";
import CategoryGrid from "../categories/category-grid";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase.from('categories').select('*').order('order_index')

  return (
    <main className="flex flex-col min-h-screen">
      <HeroMain />
      <CategoryGrid categories={categories}/>
      <Steps />
      <Features />
      <Testimonials />
      <Faq />
      <Footer />
    </main>
  );
}
