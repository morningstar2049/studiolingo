import type { Metadata } from "next";
import LevelTestWrapper from "./LevelTestWrapper";
import { loadLevelTest } from "@/lib/levelTest";
import LevelTestInfo, {
  LEVEL_TEST_FAQ,
} from "@/components/LevelTest/LevelTestInfo";
import { faqSchema } from "@/lib/schema";

export const revalidate = 60;

// Search title. Front-loads the phrases people type — "უფასო ინგლისურის
// ტესტი", "ინგლისურის ტესტი", "დონის დამდგენი", "ონლაინ" — so the words that
// match the query come first and survive Google cutting long titles.
const title = "უფასო ინგლისურის ტესტი — დონის დამდგენი, ონლაინ | Studio Lingo";
const description =
  "ინგლისურის დონის ტესტი უფასოდ და ონლაინ: 48 კითხვა, მოსასმენი დავალებებით. ტესტი შენს დონეს ერგება და რამდენიმე წუთში გაჩვენებს შედეგს A1-დან C1-მდე.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/language-test" },
  openGraph: { title, description, images: ["/og-logo.png"] },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-logo.png"],
  },
};

export default async function Page() {
  const { questions, texts } = await loadLevelTest();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            faqSchema(LEVEL_TEST_FAQ.map((f) => ({ q: f.q, plain: f.a }))),
          ),
        }}
      />
      {/* The test container is left exactly as it was: its natural-flow
          height is what keeps the header visible on phones. */}
      <div
        id="level-test"
        className="p-4 flex items-center justify-center h-auto sm:h-[calc(100vh-84px)]"
      >
        <LevelTestWrapper
          levelTest={questions}
          texts={texts}
        />
      </div>
      <LevelTestInfo />
    </>
  );
}
