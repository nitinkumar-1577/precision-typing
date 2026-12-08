
import { Link } from "react-router-dom";

const OnlineTypingTest = () => {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        <Link
          to="/"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to Precision Typing
        </Link>

        <header className="mt-8 space-y-4">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Free Online Typing Test
          </h1>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">
            Test your typing speed and accuracy with Precision Typing.
            Practice typing words, keystrokes, and paragraphs, and measure
            your performance in Words Per Minute (WPM).
          </p>
          <Link
            to="/"
            className="inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Start Typing Test
          </Link>
        </header>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold">What Is a Typing Test?</h2>
          <p className="leading-7 text-muted-foreground">
            A typing test measures how quickly and accurately you can type
            text using a keyboard. It helps you understand your current
            typing performance and identify areas for improvement.
          </p>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="text-2xl font-bold">
            Understand WPM and Typing Accuracy
          </h2>
          <p className="leading-7 text-muted-foreground">
            Words Per Minute (WPM) is a common measurement of typing speed.
            Accuracy represents how correctly you type the given text.
            Both measurements help you track your typing progress.
          </p>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="text-2xl font-bold">
            Practice Different Typing Modes
          </h2>
          <ul className="list-disc space-y-2 pl-6 leading-7 text-muted-foreground">
            <li>Word typing practice.</li>
            <li>Keystroke typing practice.</li>
            <li>Paragraph typing practice.</li>
            <li>Timed typing tests from 1 to 20 minutes.</li>
          </ul>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="text-2xl font-bold">
            Frequently Asked Questions
          </h2>

          <div>
            <h3 className="font-semibold">Is this online typing test free?</h3>
            <p className="mt-1 leading-7 text-muted-foreground">
              Yes. Precision Typing provides free typing practice and
              performance measurement.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">
              How can I check my typing speed?
            </h3>
            <p className="mt-1 leading-7 text-muted-foreground">
              Start a typing test, enter the displayed text, and review
              your WPM and accuracy in the results.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">
              Can I practice typing for different durations?
            </h3>
            <p className="mt-1 leading-7 text-muted-foreground">
              Yes. You can select a test duration between 1 and 20 minutes.
            </p>
          </div>
        </section>

        <div className="mt-10 border-t border-border pt-6">
          <Link to="/" className="font-medium text-primary hover:underline">
            Go to Precision Typing homepage →
          </Link>
        </div>
      </div>
    </main>
  );
};

export default OnlineTypingTest;
