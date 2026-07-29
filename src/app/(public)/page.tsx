"use client";

import Link from "next/link";
import bg from './home_bg.png';
import exampleImg from './example_img.png';
import Header from '@/components/Header';
import Login from '@/components/client/Login';
import AboutUs from '@/components/client/AboutUs';
import { useMediaQuery } from 'react-responsive';
import { useEffect, useState } from "react";

export default function LandingPage() {
  const smallScreenQuery = useMediaQuery({ query: '(max-width: 440px)' });
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });
  const isColumnQuery = useMediaQuery({ query: '(max-width: 890px)' });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const mobile = mounted && isMobile;
  const smallScreen = mounted && smallScreenQuery;
  const isColumn = mounted && isColumnQuery;

  return (
    <main>
        {mobile && (
          <div className="w-full bg-accent-1 text-primary text-center py-2 px-4 font-sans text-h2">
            This app is optimized for larger screens and works best on a laptop or tablet.
          </div>
        )}
      <Header
          titleColor = "var(--neutral-light)"
          headerColor="var(--primary)"
          rightContent={
            <div className="flex gap-6 items-center ml-auto">
              <div className={smallScreen ? "hidden" : "block"}>
                <AboutUs/>
              </div>
              <Login/>
            </div>
          }
          />
      <div className="flex flex-col w-full">
        <div className="flex-col flex-wrap bg-cover bg-center min-h-screen flex w-full items-center justify-center"
        style={{ backgroundImage: `url(${bg.src})` }}
        >
          <div className="flex flex-col items-center">
            <h1 className={mobile ? "font-display text-title font-medium leading-normal text-center text-secondary max-w-[80vw]" : "font-display text-title font-medium leading-normal text-center text-secondary max-w-[40vw]"}>
            Welcome to LexShareWare</h1>
            <p className="font-sans text-sub text-primary text-center max-w-[50vw] mb-[3vh]">
            We are on a mission to provide reusable dishware to the entire Lexington, MA community. Sign up to access our lending library of materials.

            </p>
            {/* Link Create An Account button to the sign up page */}
            <Link href="/sign-up">
            <button className="text-center text-btn text-primary bg-accent-1 py-[1vh] pt-[1.6vh] rounded-[50px] border-[3px] border-primary shadow-[4px_4px_0_0_#08455A] w-[30vw] mb-[1.5vh] min-w-[230px]">
              Create an Account
            </button>
            </Link>
            {/* Link the Log in button to the log in page */}
            <Link href="/sign-in">
            <button className="text-btn text-primary bg-accent-2 py-[1vh] pt-[1.6vh] rounded-[50px] border-[3px] border-primary shadow-[4px_4px_0_0_#08455A] w-[30vw] mb-[1.5vh] min-w-[230px]">
              Log in
            </button>
            </Link>
            <div className="flex flex-col items-center mt-4 justify-center absolute bottom-[-3vh]">
            <p className="font-display text-secondary text-p font-medium leading-normal mb-[20px]">Learn more about us.</p>
            {/* Link arrow to id of the learn more section */}
            <a href='#about-section' className="items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 38 38" fill="#037C57">
                <path d="M37.0667 20.4212C37.5425 21.0149 37.7854 21.7618 37.7497 22.5218C37.714 23.2818 37.4023 24.0027 36.873 24.5493L36.5824 24.8149L20.9574 37.3149C20.4556 37.7164 19.8422 37.9535 19.2007 37.9937C18.5593 38.034 17.9211 37.8755 17.373 37.5399L17.0511 37.3149L1.42612 24.8149C0.803023 24.3191 0.392715 23.6041 0.278991 22.8159C0.165268 22.0278 0.356708 21.226 0.814214 20.5742C1.27172 19.9225 1.96078 19.4699 2.74067 19.3091C3.52055 19.1482 4.33243 19.2911 5.0105 19.7087L5.33237 19.9337L19.0042 30.8743L32.6761 19.9368C32.9966 19.6802 33.3645 19.4892 33.7587 19.3749C34.153 19.2605 34.566 19.2249 34.974 19.2702C35.382 19.3155 35.7771 19.4407 36.1368 19.6387C36.4964 19.8367 36.8135 20.1037 37.0699 20.4243L37.0667 20.4212ZM37.0667 1.67116C37.5425 2.26489 37.7854 3.01181 37.7497 3.77182C37.714 4.53183 37.4023 5.25272 36.873 5.79928L36.5824 6.06491L20.9574 18.5649C20.4556 18.9664 19.8422 19.2035 19.2007 19.2437C18.5593 19.284 17.9211 19.1255 17.373 18.7899L17.0511 18.5649L1.42612 6.06491C0.803023 5.56907 0.392715 4.85407 0.278991 4.06593C0.165268 3.27779 0.356708 2.47597 0.814214 1.82421C1.27172 1.17245 1.96078 0.719932 2.74067 0.559067C3.52055 0.398203 4.33243 0.541129 5.0105 0.958657L5.33237 1.18366L19.0042 12.1243L32.6761 1.18678C32.9966 0.930179 33.3645 0.739233 33.7587 0.624854C34.153 0.510476 34.566 0.474907 34.974 0.520179C35.382 0.565451 35.7771 0.690678 36.1368 0.888703C36.4964 1.08673 36.8135 1.35367 37.0699 1.67428L37.0667 1.67116Z" fill="#037C57" />
              </svg>
            </a>
            </div>
          </div>
      </div>

        <div id="about-section" className={isColumn ? "flex-wrap flex-col flex items-center justify-between bg-primary px-[8vw] py-[8vh]" : "flex items-center justify-between bg-primary px-[8vw] py-[8vh]"}>
          <div className="mr-10px">
            <h2 className={isColumn ? "font-display text-h1 text-center text-[var(--neutral-light)]" : "font-display text-h1 text-[var(--neutral-light)]"}>
              What is LexShareWare?
            </h2>
            <div className={isColumn ? "max-w-[90vw] mt-6" : "max-w-[50vw] mt-6"}>
              <p className="font-sans text-white mb-8"> 
                In keeping with the mission of our organization to reduce the amount of waste produced by our community, Lexington Zero Waste Collaborative and LexCAN, in partnership with LPS Green Teams, maintains a lending library of durable, reusable tableware items for use by residents and local event organizers. 
              </p>
              <p className="text-white font-sans ">
                This is a free service to the community. The LexShareWare library is staffed by a small number of volunteers handling a high volume of items for numerous events. As the borrower, you are expected to wash and dry all items before returning them in their containers and to notify us of any breakage or lost or malfunctioning items.
              </p>
              <p className="text-white font-sans mb-8">
                We prefer to not purchase new items for the library, practicing our credo that reuse is better in creating less waste. In fact, many of our acquisitions have come from donations. 
                Please contact us if you have any items you would like to donate.
              </p>        
              <p className="text-white font-sans">
                Finally, we&apos;d like to thank Brookhaven for providing a closet space for storing items for the community to share.
              </p>
            </div>
          </div>
          <img className={isColumn ? "w-[70vw] h-auto shadow-[4px_4px_0_0_#88D497] rounded-[20%/30%] border-[3px] border-secondary-light mt-[50px]" : "w-[30vw] h-auto shadow-[4px_4px_0_0_#88D497] rounded-[20%/30%] border-[3px] border-secondary-light"} src={exampleImg.src} alt="example" />
        </div>

        

        <div id="learnmore" className="flex-col bg-cover bg-center w-full flex items-center justify-center bg-secondary-light w-80vw px-[10vw] py-[10vh]">
            <h1 className="font-display text-h1 text-primary mb-2 text-center">
              Curious to Learn More?</h1>
            <p className="font-sans text-base text-gray-700 w-[85vw] text-center">Learn about the Lexington Zero Waste Collaborative at lexzerowaste.com or contact us at lexshareadmin@lexzerowaste.org.</p>
          
        </div>
      </div>    
    
    </main>
  );
}
