import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageCircle, Phone, Mail, HelpCircle, ChevronRight, FileText, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';

const faqs = [
  {
    question: 'How do I track my order?',
    answer: 'Once your order is placed, you can track it in real-time from the "Orders" section. You\'ll receive notifications for each status update including when your order is confirmed, being prepared, out for delivery, and delivered.',
  },
  {
    question: 'What payment methods are accepted?',
    answer: 'We accept all major credit/debit cards, UPI, net banking, and digital wallets. Cash on delivery is also available for select locations.',
  },
  {
    question: 'How do I cancel my order?',
    answer: 'You can cancel your order within 2 minutes of placing it. After that, please contact our support team. Refunds are processed within 5-7 business days.',
  },
  {
    question: 'What if I receive a wrong or damaged order?',
    answer: 'Please report the issue immediately through the app. Take photos of the issue and our team will arrange a refund or replacement within 24 hours.',
  },
  {
    question: 'How do promo codes work?',
    answer: 'Enter your promo code at checkout. Each code has specific terms like minimum order value and maximum discount. Codes can only be used once per account.',
  },
  {
    question: 'How do I become a delivery partner?',
    answer: 'Visit our careers page or download the ZestBites Partner app. You\'ll need a valid ID, a vehicle, and to complete our onboarding process.',
  },
];

const SupportPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              How can we help?
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              Get quick answers to common questions or reach out to our support team
            </p>
          </motion.div>

          {/* Contact Options */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card rounded-2xl p-6 text-center hover-lift cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Live Chat</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Chat with our support team 24/7
              </p>
              <Button variant="outline" className="w-full">
                Start Chat
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card rounded-2xl p-6 text-center hover-lift cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Phone className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-2">Call Us</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Available Mon-Sun, 8am - 10pm
              </p>
              <Button variant="outline" className="w-full">
                +1 (555) 123-4567
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card rounded-2xl p-6 text-center hover-lift cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-semibold mb-2">Email</h3>
              <p className="text-sm text-muted-foreground mb-4">
                We'll respond within 24 hours
              </p>
              <Button variant="outline" className="w-full">
                support@zestbites.com
              </Button>
            </motion.div>
          </div>

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card rounded-2xl p-6 mb-12"
          >
            <div className="flex items-center gap-2 mb-6">
              <HelpCircle className="w-5 h-5 text-primary" />
              <h2 className="font-semibold text-lg">Frequently Asked Questions</h2>
            </div>

            <Accordion type="single" collapsible className="space-y-2">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`faq-${index}`} className="border rounded-xl px-4">
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-6"
          >
            <h2 className="font-semibold text-lg mb-4">Helpful Resources</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <a
                href="#"
                className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <span>Terms of Service</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </a>
              <a
                href="#"
                className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-primary" />
                  <span>Privacy Policy</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </a>
            </div>
          </motion.div>
        </div>
      </main>

      <CartDrawer />
    </div>
  );
};

export default SupportPage;
