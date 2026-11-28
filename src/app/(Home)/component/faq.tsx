"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

type FAQItem = {
  question: string;
  answer: string;
};

const faqs: FAQItem[] = [
  {
    question: "Are the prices the same as the market?",
    answer:
      "Yes. Prices reflect real market rates, updated regularly to stay fair and transparent.",
  },
  {
    question: "How do I know the items will be fresh?",
    answer:
      "Every item is inspected by a trained Ojarun agent at the market using clear freshness standards before it's packed for delivery.",
  },
  {
    question: "What happens if something is unavailable?",
    answer:
      "If an item isn't available or doesn't meet our quality standard, your agent handles it the way you chose at checkout: call you first, replace it with something similar, or remove it from your order.",
  },
  {
    question: "Where do you deliver?",
    answer:
      "We currently deliver within Ibadan only. Delivery is ₦1,300 for up to 4 km from UI Second Gate; farther than that it's ₦700 plus ₦190 per km. You see the exact fee at checkout before you pay.",
  },
  {
    question: "When will my order arrive?",
    answer:
      "We deliver four times a day: 9 am, 12 pm, 3 pm and 6 pm, and you choose the time when you order, on the website or on WhatsApp. You can pick any of today's remaining times or any time tomorrow. The earliest you can pick depends on when you order: between 7 am and 10 am it is 12 pm, between 10 am and 1 pm it is 3 pm, between 1 pm and 4 pm it is 6 pm, and after 4 pm it is 9 am the next morning. If you don't choose, we deliver at the earliest time.",
  },
  {
    question: "Which markets do we pick up from?",
    answer:
      "We source from a network of trusted local markets. The specific market depends on your location and the items in your order.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section id="faq" className="relative w-full bg-white py-20 px-4 scroll-mt-20">

      {/* Decorative grocery bag — Figma: 193×249, angle 23.81°. Sits beside FAQ accordion on the left, lower portion */}
      <div className="pointer-events-none absolute bottom-0 left-4 hidden sm:left-8 lg:left-18 lg:block">
        <Image
          src="/assets/groceries-bag-left.png"
          alt=""
          width={280}
          height={361}
          className="h-auto w-72 object-contain"
        />
      </div>

        {/* Groceries bag — sits at the bottom-right, overflowing the card. Drop image at /assets/groceries-bag.png */}
      <Image
        src="/assets/groceries-bag.png"
        alt=""
        aria-hidden
        width={280}
        height={320}
        className="pointer-events-none absolute -right-[0px] -top-32 z-10 hidden h-auto w-40 sm:-bottom-40 sm:block sm:w-52 lg:w-64"
      />

      {/* Heading */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="relative z-10 text-center mb-10"
      >
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
          Frequently Asked Questions
        </h2>
      </motion.div>

      {/* Accordion container */}
      <motion.div
        variants={stagger(0.08, 0.05)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="relative z-10 mx-auto max-w-3xl rounded-2xl bg-primary overflow-hidden divide-y divide-gray-100 p-2 pb-0"
      >
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <motion.div key={i} variants={fadeUp} className="bg-white mb-2 rounded-lg ">
              <button
                onClick={() => toggle(i)}
                className="flex w-full items-center justify-between px-6 py-5 text-left cursor-pointer mb-2"
                aria-expanded={isOpen}
              >
                <span className="text-base sm:text-lg font-semibold text-gray-800">
                  {faq.question}
                </span>
                <span
                  className={`ml-4 shrink-0 flex items-center justify-center w-7 h-7 rounded-full border border-gray-300 text-gray-500 transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
                </span>
              </button>

              {/* Answer — animated expand */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                {/* Answer — Figma: 751×24, DM Sans 400, 16/24, -2%, #242424 */}
                <p className="px-6 pb-5 text-base leading-6 tracking-[-0.02em] text-[#242424]">
                  {faq.answer}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

    </section>
  );
}