import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎓</span>
            <span className="text-xl font-bold">DOST</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Your AI Study Buddy That{" "}
            <span className="text-primary">Actually Teaches</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            DOST uses the Socratic method to guide you to understanding through questions,
            not just give you answers. Create adaptive study plans, track progress,
            and learn with a friend who has your back.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="text-lg px-8">
                Start Learning Free
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button size="lg" variant="outline" className="text-lg px-8">
                See How It Works
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <section id="how-it-works" className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12">
            How DOST Helps You Learn
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <div className="text-3xl mb-2">🤔</div>
                <CardTitle>Socratic Method</CardTitle>
                <CardDescription>
                  Instead of giving you answers, DOST asks guiding questions
                  to help you discover solutions yourself.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="text-3xl mb-2">📅</div>
                <CardTitle>Adaptive Plans</CardTitle>
                <CardDescription>
                  Create personalized study schedules based on your exam dates,
                  confidence levels, and available time.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="text-3xl mb-2">🔄</div>
                <CardTitle>Smart Rescheduling</CardTitle>
                <CardDescription>
                  Missed a study session? DOST automatically rebalances your
                  plan to keep you on track.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="text-3xl mb-2">🤝</div>
                <CardTitle>Study Buddy</CardTitle>
                <CardDescription>
                  Get friendly check-ins, encouragement, and accountability
                  like having a supportive friend.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* Example Conversation */}
        <section className="mt-24 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">
            See DOST in Action
          </h2>
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm">
                  You
                </div>
                <div className="flex-1 bg-secondary rounded-lg p-3">
                  <p>What&apos;s the derivative of x³ + 2x²?</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                  🎓
                </div>
                <div className="flex-1 bg-primary/10 rounded-lg p-3">
                  <p>
                    Good question! Before we dive in - what do you remember about
                    the power rule? Like, if you had just x², what would its derivative be?
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm">
                  You
                </div>
                <div className="flex-1 bg-secondary rounded-lg p-3">
                  <p>Oh, that would be 2x right? Because you multiply by the power and subtract one?</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                  🎓
                </div>
                <div className="flex-1 bg-primary/10 rounded-lg p-3">
                  <p>
                    Exactly! 🎯 Now you&apos;ve got the power rule down. Can you apply
                    that same logic to x³? And then what about that 2x² term?
                  </p>
                </div>
              </div>
            </div>
          </Card>
          <p className="text-center text-muted-foreground mt-4 text-sm">
            DOST guides you to the answer instead of just telling you.
          </p>
        </section>

        {/* CTA */}
        <section className="mt-24 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Actually Learn?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join students who are mastering their subjects through guided discovery.
          </p>
          <Link href="/signup">
            <Button size="lg" className="text-lg px-8">
              Get Started Free
            </Button>
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-16 border-t">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>🎓</span>
            <span>DOST - Your AI Study Companion</span>
          </div>
          <p>&quot;Dost&quot; means &quot;friend&quot; in Hindi/Urdu</p>
        </div>
      </footer>
    </div>
  );
}
