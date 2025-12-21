import Link from "next/link"
import { LandingLayout } from "../components/landing-layout"
import { Hero } from "../components/hero"
import { Problems } from "../components/problems"
import { UseCases } from "../components/use-cases"
import { Features } from "../components/features"
import { Security } from "../components/security"
import { Footer } from "../components/footer"

export default function Home() {
  return (
    <LandingLayout>
      <Hero />
      <Problems />
      <UseCases />
      <Features />
      <Security />
      <Footer />
    </LandingLayout>
  )
}
