import bg from "@/assets/greenUtensilsBg.png";
export default function Information() {
  return (
  <main
    className="min-h-screen w-screen h-auto bg-cover bg-center items-center justify-center flex flex-col"
    style={{ backgroundImage: `url(${bg.src})` }}
  >
    <div className="flex flex-col items-center justify-start w-[85%] h-auto self-center border border-gray-300 rounded-[20px] bg-white px-[5vw] py-[4vh] pt-[6vh] shadow-sm my-[5vh]">
      <div className="w-full max-w-[1100px]">
        <h1 className="font-display text-[56px] leading-none text-secondary mb-4">
          FAQs: What You Can Expect
        </h1>

        <div className="border-t-2 border-b-2 py-4 mb-8">
          <section className="mb-6">
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Request Items
            </h2>
            <ol className="list-decimal pl-6 text-[18px] leading-8 text-black">
              <li>
                Create an account with LexShareWare. This is so that we can contact
                you and you can receive reminders when you borrow.
              </li>
              <li>
                You will submit a LexShareWare borrow request following the website
                instructions. These instructions will indicate the item type(s) and
                quantity needed, date and time of collection and return.
              </li>
              <li>
                Please wait for a confirmation email/text before collecting any
                items. Your borrow request will generate an email to a volunteer
                administrator to arrange with you a date, time and location to pick
                up the borrowed LexShareWare items.
              </li>
            </ol>
          </section>

          <section className="mb-6">
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Pick-up Process
            </h2>
            <ol className="list-decimal pl-6 text-[18px] leading-8 text-black">
              <li>
                The administrator will help you locate your reserved items at the
                designated location. You should inspect the items before accepting
                them. The administrator will note any existing damage.
              </li>
              <li>You will confirm receipt of requested items.</li>
            </ol>
          </section>

          <section className="mb-6">
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Cleaning
            </h2>
            <ol className="list-decimal pl-6 text-[18px] leading-8 text-black">
              <li>
                You should wash and dry all dishware and utensils in a dishwasher.
                You should wash other items in a sink or washing machine as
                appropriate.
              </li>
              <li>
                After the items are clean, sort items into their respective bins for
                efficient return.
              </li>
              <li>
                Return items clean and ready for the next borrower. A failure to do
                so by the Borrower may result in suspension of borrowing privileges.
              </li>
            </ol>
          </section>

          <section className="mb-6">
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Return Items
            </h2>
            <ol className="list-decimal pl-6 text-[18px] leading-8 text-black">
              <li>
                You should return all LexShareWare items to the designated return
                location by the agreed-upon time.
              </li>
              <li>
                A LexShareWare administrator will count and inspect each item.
              </li>
              <li>
                A LexShareWare administrator will record any missing or damaged items
                and review them with you.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Late Returns
            </h2>
            <ol className="list-decimal pl-6 text-[18px] leading-8 text-black">
              <li>
                You should notify LexShareWare (via the app?) in advance if delays
                occur.
              </li>
              <li>Late returns may affect borrowing privileges.</li>
            </ol>
          </section>
        </div>

        <div>
          <h1 className="font-display text-[56px] leading-none text-secondary mb-5">
            Best Practices
          </h1>

          <p className="text-[18px] leading-8 text-black mb-6">
            LexShareWare was created to help you reduce waste by using reusable
            items for your events and ensuring that any waste is properly sorted.
            Below are guidelines and suggestions for your Zero Waste event.
          </p>

          <section className="mb-6">
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Pre-Event
            </h2>
            <ul className="list-disc pl-6 text-[18px] leading-8 text-black">
              <li>
                Pick up LexShareWare one day before your event (or as agreed upon
                with the volunteer administrator).
              </li>
              <li>Count the items to ensure you have all of the items requested.</li>
              <li>
                Create a designated area with signage for sorting recycling, food
                waste and napkins, trash and used dishware and utensil items.
              </li>
              <li>
                Have all bins set-up together for ease of sorting and adherence.
              </li>
            </ul>
          </section>

          <section className="mb-6">
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Event Time
            </h2>
            <ul className="list-disc pl-6 text-[18px] leading-8 text-black">
              <li>
                Tell guests that LexShareWare is being used (items are borrowed and
                need to be returned). Post our sign please!
              </li>
              <li>
                Explain the sorting system so guests know where to place their used
                items.
              </li>
              <li>
                Let people know that the LexShareWare items are available to all
                interested Lexington residents.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-[22px] text-primary font-bold mb-2">
              Post Event
            </h2>
            <ul className="list-disc pl-6 text-[18px] leading-8 text-black">
              <li>
                Count items as close to the end of your event as possible. This can
                help reduce losses.
              </li>
              <li>
                <span className="font-bold">
                  Tip: provide containers that people can take home for leftovers.
                </span>
              </li>
              <li>
                Clean plates, glasses, pitchers and utensils. They are dishwasher
                safe.
              </li>
              <li>Launder and fold napkins and tablecloths.</li>
              <li>
                Arrange to return LexShareWare items the day after your event or as
                agreed upon.
              </li>
              <li>
                Alert LexShareWare administrator if any items are lost or broken.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </main>
  );
}