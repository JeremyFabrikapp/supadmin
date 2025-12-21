import Link from "next/link"
import { Github, Twitter, BookOpen, Code, Users, FileText, Scale } from "lucide-react"
import { LINKS } from "@supadmin/lib"

export function Footer() {
  return (
    <footer className="border-t py-12 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="font-bold text-lg mb-3">
              <span className="text-primary">Sup</span>Admin
            </div>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              The missing analytics dashboard for Supabase. AI-powered insights, zero-knowledge security, works everywhere. Open source and free.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href={LINKS.GITHUB}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="GitHub Repository"
              >
                <Github className="h-5 w-5" />
              </Link>
              <Link
                href={LINKS.TWITTER}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href={LINKS.DOCS}
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Documentation
                </Link>
              </li>
              <li>
                <Link
                  href={LINKS.GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <Github className="h-3.5 w-3.5" />
                  GitHub Project
                </Link>
              </li>
              <li>
                <Link
                  href={LINKS.GITHUB_ISSUES}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Report Issues
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Community</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/CONTRIBUTING.md"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <Code className="h-3.5 w-3.5" />
                  Contributing
                </Link>
              </li>
              <li>
                <Link
                  href="/CODE_OF_CONDUCT.md"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <Users className="h-3.5 w-3.5" />
                  Code of Conduct
                </Link>
              </li>
              <li>
                <Link
                  href={LINKS.GITHUB_DISCUSSIONS}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Discussions
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/LICENSE"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <Scale className="h-3.5 w-3.5" />
                  MIT License
                </Link>
              </li>
              <li>
                <span className="text-muted-foreground">
                  Open Source
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Agentik Studio. All rights reserved.
          </p>
          <p>
            Built by Agentik Studio. Released under MIT License.
          </p>
        </div>
      </div>
    </footer>
  )
}
