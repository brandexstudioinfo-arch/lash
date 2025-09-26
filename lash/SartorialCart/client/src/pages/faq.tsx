import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQ() {
  const [openItem, setOpenItem] = useState<number | null>(null);

  const faqItems: FAQItem[] = [
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy for all items in original condition with tags attached. Returns are free of charge, and we provide a prepaid shipping label."
    },
    {
      question: "How long does shipping take?",
      answer: "Standard shipping takes 3-5 business days within the US. Express shipping (1-2 business days) and international shipping options are also available at checkout."
    },
    {
      question: "What materials do you use?",
      answer: "We use premium cotton blends, organic materials, and sustainable fabrics. All our products are pre-shrunk and designed to maintain their shape and quality over time."
    },
    {
      question: "Do you offer size exchanges?",
      answer: "Yes, we offer free size exchanges within 30 days of purchase. Simply contact our customer service team to arrange an exchange."
    },
    {
      question: "How do I care for my LUXE items?",
      answer: "Machine wash cold with like colors, tumble dry low, and avoid bleach. For best results, wash inside out and remove promptly from dryer to prevent wrinkles."
    },
    {
      question: "Do you ship internationally?",
      answer: "Yes, we ship worldwide. International shipping times vary by location but typically take 7-14 business days. All duties and taxes are calculated at checkout."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, Mastercard, American Express), PayPal, Apple Pay, and Google Pay through our secure checkout system."
    },
    {
      question: "How can I track my order?",
      answer: "Once your order ships, you'll receive a tracking number via email. You can use this number to track your package on our website or the carrier's website."
    }
  ];

  const toggleItem = (index: number) => {
    setOpenItem(openItem === index ? null : index);
  };

  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-light tracking-wide text-center mb-12">FREQUENTLY ASKED QUESTIONS</h1>
        
        <div className="space-y-4">
          {faqItems.map((item, index) => (
            <div key={index} className="bg-card rounded-lg overflow-hidden">
              <Button
                variant="ghost"
                onClick={() => toggleItem(index)}
                className="w-full text-left p-6 flex justify-between items-center hover:bg-muted transition-colors h-auto"
                data-testid={`button-faq-${index}`}
              >
                <span className="text-lg font-medium pr-4">{item.question}</span>
                <ChevronDown 
                  className={`w-5 h-5 transition-transform flex-shrink-0 ${
                    openItem === index ? "rotate-180" : ""
                  }`} 
                />
              </Button>
              {openItem === index && (
                <div className="px-6 pb-6" data-testid={`text-faq-answer-${index}`}>
                  <p className="text-muted-foreground">{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
