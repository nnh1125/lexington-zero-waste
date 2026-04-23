import bg from "@/assets/greenUtensilsBg.png";
import Link from "next/link";

const faqSections = [
  {
    id: "request-items",
    title: "Request Items",
    items: [
      "Create an account with LexShareWare. This is so that we can contact you and you can receive reminders when you borrow.",
      "You will submit a LexShareWare borrow request following the website instructions. These instructions will indicate the item type(s), quantity needed, and the date and time of collection and return.",
      "Please wait for a confirmation email or text before collecting items. Your request will generate an email to a volunteer administrator to arrange a date, time, and location for pickup.",
    ],
  },
  {
    id: "pickup-process",
    title: "Pick-up Process",
    items: [
      "The administrator will help you locate your reserved items at the designated location. You should inspect the items before accepting them.",
      "The administrator will note any existing damage.",
      "You will confirm receipt of requested items.",
    ],
  },
  {
    id: "cleaning",
    title: "Cleaning",
    items: [
      "You should wash and dry all dishware and utensils in a dishwasher. Other items should be cleaned in a sink or washing machine as appropriate.",
      "After the items are clean, sort them into their respective bins for efficient return.",
      "Return items clean and ready for the next borrower. Failure to do so may result in suspension of borrowing privileges.",
    ],
  },
  {
    id: "returning-items",
    title: "Returning Items",
    items: [
      "You should return all LexShareWare items to the designated return location by the agreed-upon time.",
      "A LexShareWare administrator will count and inspect each item.",
      "A LexShareWare administrator will record any missing or damaged items and review them with you.",
    ],
  },
  {
    id: "late-items",
    title: "Late Items",
    items: [
      "You should notify LexShareWare if delays in return occur.",
      "Late returns may affect borrowing privileges.",
    ],
  },
];

const bestPracticeSections = [
  {
    id: "pre-event",
    title: "Pre-Event",
    items: [
      "Pick up LexShareWare one day before your event or as agreed upon with the volunteer administrator.",
      "Count the items to ensure you have all of the items requested.",
      "Create a designated area with signage for sorting recycling, food waste, napkins, trash, and used dishware and utensils.",
      "Have all bins set up together for ease of sorting and adherence.",
    ],
  },
  {
    id: "event-time",
    title: "Event Time",
    items: [
      "Tell guests that LexShareWare is being used and that items are borrowed and need to be returned.",
      "Explain the sorting system so guests know where to place used items.",
      "Let people know that LexShareWare items are available to interested Lexington residents.",
    ],
  },
  {
    id: "post-event",
    title: "Post Event",
    items: [
      "Count items as close to the end of your event as possible to help reduce losses.",
      "Provide containers that people can take home for leftovers.",
      "Clean plates, glasses, pitchers, and utensils. They are dishwasher safe.",
      "Launder and fold napkins and tablecloths.",
      "Arrange to return LexShareWare items the day after your event or as agreed upon.",
      "Alert a LexShareWare administrator if any items are lost or broken.",
    ],
  },
];

const expectationSections = [
  {
    id: "borrower-responsibilities",
    title: "Borrower Responsibilities",
    items: [
      "Handle all items responsibly to avoid damage, cleanliness issues, and timely return of all borrowed items.",
      "Pick up and return each item borrowed in the allotted timeframe.",
      "Wash and dry each item before return.",
      "Report any damage, loss, or breakage immediately upon return.",
      "Acknowledge that repeated losses, breakages, late returns, or returns of dirty items may result in suspension from borrowing privileges.",
      "Agree to compensate LexShareWare fairly for any damage or loss that occurs while items are in your possession.",
    ],
  },
  {
    id: "handling-and-use",
    title: "Handling and Use of LexShareWare Items",
    items: [
      "Handle reusable items carefully to avoid chips, cracks, or loss.",
      "Do not leave borrowed items unattended or in unsafe weather conditions.",
      "Keep borrowed items in a clean and secure area when not in use.",
      "Avoid exposing items to extreme heat, chemicals, or misuse, including open flames or improper storage.",
    ],
  },
  {
    id: "cleaning-and-returning",
    title: "Cleaning and Returning of LexShareWare Items",
    items: [
      "Wash and dry all dishware and utensils in a dishwasher when possible.",
      "Sort all items into bins as directed before return.",
      "Return items to the designated return location by the agreed-upon time. If you must request a change in date or time, please notify LexShareWare at least 24 hours in advance.",
      "Return no broken items.",
    ],
  },
];

const contents = [
  {
    id: "faqs",
    heading: "FAQs: What You Can Expect",
    links: faqSections.map(({ id, title }) => ({ id, label: title })),
  },
  {
    id: "best-practices",
    heading: "Best Practices",
    links: bestPracticeSections.map(({ id, title }) => ({ id, label: title })),
  },
  {
    id: "use-expectations",
    heading: "Use Expectations",
    links: expectationSections.map(({ id, title }) => ({ id, label: title })),
  },
];

type ListSection = {
  id: string;
  title: string;
  items: string[];
};

function ContentList({
  title,
  sections,
  ordered = false,
}: {
  title: string;
  sections: ListSection[];
  ordered?: boolean;
}) {
  return (
    <section className="border-t border-[#9CB5AB] pt-7">
      {title ? (
        <h2 className="font-display text-[28px] leading-none text-secondary">{title}</h2>
      ) : null}
      <div className={`${title ? "mt-5" : ""} space-y-6`}>
        {sections.map((section) => (
          <div key={section.id} id={section.id} className="scroll-mt-28">
            <h3 className="font-display text-[20px] leading-none text-primary">{section.title}</h3>
            {ordered ? (
              <ol className="mt-3 list-decimal space-y-1.5 pl-6 font-sans text-[15px] leading-[1.35] text-black">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul className="mt-3 list-disc space-y-1.5 pl-6 font-sans text-[15px] leading-[1.35] text-black">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Information() {
  return (
    <main
      className="flex min-h-screen w-full flex-col items-center bg-cover bg-center px-4 py-6 sm:px-6 sm:py-[4vh]"
      style={{ backgroundImage: `url(${bg.src})` }}
    >
      <div className="w-full max-w-[1120px] rounded-[20px] border border-[#C7D3CC] bg-white px-4 py-5 shadow-[0_0_4px_rgba(17,21,22,0.18)] sm:px-6 sm:py-6 md:px-[4vw] md:py-[4vh]">
        <section className="rounded-[18px] border border-[#D6DED8] bg-white px-4 py-5 shadow-[0_0_3px_rgba(17,21,22,0.08)] sm:px-6">
          <h1 className="font-display text-[30px] leading-none text-secondary sm:text-[34px]">Contents</h1>
          <div className="mt-4 space-y-4">
            {contents.map((group) => (
              <div key={group.heading}>
                <Link
                  href={`#${group.id}`}
                  className="w-fit font-display text-[18px] text-primary underline hover:text-secondary"
                >
                  {group.heading}
                </Link>
                <div className="mt-2 flex flex-col gap-1">
                  {group.links.map((link) => (
                    <Link
                      key={link.id}
                      href={`#${link.id}`}
                    className="w-fit font-sans text-[14px] font-semibold leading-tight text-primary underline hover:text-secondary"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8 space-y-8 rounded-[18px] border border-[#D6DED8] bg-white px-4 py-6 shadow-[0_0_3px_rgba(17,21,22,0.08)] sm:px-6 sm:py-7">
          <div id="faqs" className="scroll-mt-28">
            <ContentList title="FAQs: What You Can Expect" sections={faqSections} ordered />
          </div>

          <section id="best-practices" className="scroll-mt-28 border-t border-[#9CB5AB] pt-7">
            <h2 className="font-display text-[28px] leading-none text-secondary">Best Practices</h2>
            <p className="mt-4 max-w-[920px] font-sans text-[15px] leading-[1.35] text-black">
              LexShareWare was created to help reduce waste by using reusable items for
              events and ensuring that any waste is properly sorted. Below are
              guidelines and suggestions for your zero waste event.
            </p>
            <div className="mt-5">
              <ContentList title="" sections={bestPracticeSections} />
            </div>
          </section>

          <div id="use-expectations" className="scroll-mt-28">
            <ContentList title="Use Expectations" sections={expectationSections} />
          </div>
        </div>
      </div>
    </main>
  );
}
