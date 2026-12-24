import VideoCourseAccordion from "@/components/Courses/VideoCourseAccordion";

// The text under the level test on /language-test. The test itself only loads
// its questions once a visitor starts it, so without this section Google sees
// an almost empty page. Everything here describes how the test really works
// (see LevelTest.tsx for the rules) — keep it in step if the test changes.

const STEPS = [
  "შეავსე სახელი და საკონტაქტო მონაცემები — ტესტი მაშინვე დაიწყება.",
  "უპასუხე კითხვებს. A1-დან C1-მდე თითოეულ დონეზე 7 კითხვაა პასუხის ვარიანტებით და 1 მოსასმენი დავალება, სადაც მოსმენილს თავად წერ. ჩვეულებრივ კითხვაზე 40 წამი გაქვს, მოსასმენზე — 60.",
  "ტესტი შენს დონეს ერგება: როცა რომელიმე დონეზე შეცდომები მომრავლდება, ტესტი იქვე ჩერდება და უფრო რთულ კითხვებზე დრო არ გეკარგება.",
  "შედეგს მაშინვე ხედავ ეკრანზე, დონის აღწერასთან ერთად, და იგებ, რომელი კურსიდან ღირს დაწყება.",
];

const LEVELS = [
  {
    code: "Beginner",
    name: "სრულიად დამწყები",
    text: "ინგლისურის სწავლას ახლა იწყებ.",
  },
  {
    code: "A1",
    name: "Elementary −",
    text: "იცი ძირითადი სიტყვები და მარტივი ფრაზები.",
  },
  {
    code: "A2",
    name: "Elementary",
    text: "მარტივად ყვები საკუთარ თავზე და ყოველდღიურ საქმეებზე.",
  },
  {
    code: "B1",
    name: "Intermediate",
    text: "ნაცნობ თემებზე თავისუფლად საუბრობ და მოგზაურობისას თავს ართმევ.",
  },
  {
    code: "B1+",
    name: "Intermediate +",
    text: "საუბრობ უფრო რთულ თემებზეც, თუმცა ზოგჯერ სიტყვებს ჯერ კიდევ ეძებ.",
  },
  {
    code: "B2",
    name: "Upper-Intermediate",
    text: "ბუნებრივად ესაუბრები უცხოელებს და იგებ სტატიებს, ფილმებს.",
  },
  {
    code: "C1",
    name: "Advanced",
    text: "ინგლისურს თავისუფლად იყენებ სამსახურში და სწავლაში, გრძნობ ნიუანსებს.",
  },
];

// Also used for the FAQPage structured data on the page, so the answers Google
// reads are exactly the ones on screen.
export const LEVEL_TEST_FAQ = [
  {
    q: "ტესტი მართლა უფასოა?",
    a: "დიახ, ინგლისურის დონის ტესტი სრულად უფასოა. გადახდა ან კურსზე ჩაწერა საჭირო არ არის.",
  },
  {
    q: "რამდენ ხანს გრძელდება ტესტი?",
    a: "ტესტი შენს დონეს ერგება, ამიტომ ხანგრძლივობა განსხვავდება: დამწყებისთვის რამდენიმე წუთია, ხოლო ვინც C1-მდე მიდის — მაქსიმუმ დაახლოებით 35 წუთი. ჩვეულებრივ კითხვაზე 40 წამი გაქვს, მოსასმენზე — 60.",
  },
  {
    q: "საჭიროა რეგისტრაცია?",
    a: "ანგარიშის შექმნა და პაროლი არ გჭირდება. ტესტის დაწყებამდე მხოლოდ სახელს, გვარს, ელფოსტას, ტელეფონის ნომერსა და ასაკს მიუთითებ.",
  },
  {
    q: "ტესტი მოსმენასაც ამოწმებს?",
    a: "დიახ. თითოეულ დონეზე ერთი მოსასმენი დავალებაა: ჩანაწერს უსმენ და პასუხს თავად წერ.",
  },
  {
    q: "ეს ოფიციალური სერტიფიკატია?",
    a: "არა. ტესტი გაჩვენებს შენს მიახლოებით დონეს, რომ სწორი კურსი აირჩიო. ოფიციალური სერტიფიკატისთვის საერთაშორისო გამოცდაა საჭირო, მაგალითად IELTS ან Cambridge.",
  },
  {
    q: "შემიძლია ტესტის თავიდან გავლა?",
    a: "დიახ, შედეგის ეკრანზე „ტესტის თავიდან გავლა“ ღილაკით, რამდენჯერაც გინდა.",
  },
  {
    q: "რა ხდება ტესტის შემდეგ?",
    a: "შედეგის ეკრანზე ნახავ შენი დონის აღწერას და შესაბამის კურსებს. თუ კურსის დაწყება გინდა, გრაფიკის შესათანხმებლად მესენჯერში მოგვწერე.",
  },
];

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      style={{ fontFeatureSettings: "'case' on" }}
      className="text-xl font-bold sm:text-2xl text-lingo-black"
    >
      {children}
    </h2>
  );
}

export default function LevelTestInfo() {
  return (
    <section className="px-4 pb-16">
      <div className="w-full max-w-3xl mx-auto rounded-[24px] bg-[#fff] border border-[#eceef2] p-6 sm:p-10 text-[15px] sm:text-base leading-relaxed text-[#4b5563]">
        <Heading>უფასო ინგლისურის დონის ტესტი ონლაინ</Heading>
        <p className="mt-4">
          ეს ინგლისურის ტესტი შენს დონეს უფასოდ და ონლაინ ადგენს — A1-დან
          C1-მდე. ის აგებულია იმავე დონეებზე, რომლებითაც Studio Lingo-ს
          კურსებია დაყოფილი, ამიტომ შედეგი პირდაპირ გეუბნება, რომელი
          კურსიდან დაიწყო.
        </p>

        <div className="mt-10">
          <Heading>როგორ მუშაობს დონის დამდგენი ტესტი</Heading>
          <ol className="mt-5 space-y-4">
            {STEPS.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex items-center justify-center w-8 h-8 text-sm font-bold rounded-full shrink-0 bg-lingo-green/10 text-lingo-green">
                  {i + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10">
          <Heading>რა დონეებს ამოწმებს ტესტი</Heading>
          <ul className="grid gap-3 mt-5 sm:grid-cols-2">
            {LEVELS.map((l) => (
              <li
                key={l.code}
                className="p-4 border rounded-2xl border-[#eceef2] bg-[#f8faf9]"
              >
                <p className="font-bold text-lingo-black">
                  <span className="text-lingo-green">{l.code}</span>
                  <span className="font-medium text-[#6b7280]">
                    {" "}
                    · {l.name}
                  </span>
                </p>
                <p className="mt-1 text-[14px]">{l.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10">
          <Heading>ხშირად დასმული კითხვები</Heading>
          <div className="mt-5">
            <VideoCourseAccordion
              items={LEVEL_TEST_FAQ.map((f) => ({ title: f.q, body: f.a }))}
            />
          </div>
        </div>

        <div className="mt-10 text-center">
          <a
            href="#level-test"
            style={{ fontFeatureSettings: "'case' on" }}
            className="inline-flex items-center justify-center px-7 py-3 text-[15px] font-bold rounded-full text-[#fff] bg-lingo-green transition-transform hover:scale-105"
          >
            ტესტის დაწყება ↑
          </a>
        </div>
      </div>
    </section>
  );
}
