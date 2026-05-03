import { motion } from 'framer-motion';
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-card border-t border-border">
      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl gradient-hero p-8 md:p-12"
        >
          <div className="relative z-10 max-w-xl">
            <h3 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground mb-4">
              Get the ZestBites App
            </h3>
            <p className="text-primary-foreground/80 mb-6">
              Order food faster with our app. Get exclusive deals and track your order in real-time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="glass" size="lg" className="text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/20">
                <span className="mr-2">🍎</span> App Store
              </Button>
              <Button variant="glass" size="lg" className="text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/20">
                <span className="mr-2">▶️</span> Play Store
              </Button>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-background/10" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-background/5" />
        </motion.div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12 border-t border-border">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🍽️</span>
              <span className="font-display text-2xl font-bold gradient-text">ZestBites</span>
            </div>
            <p className="text-muted-foreground text-sm mb-4">
              Your favorite food, delivered fast. Fresh, hot, and always delicious.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {['About Us', 'Careers', 'Partner with us', 'Blog', 'Help & Support'].map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-primary transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Refund Policy', 'Sitemap'].map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-primary transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-primary" />
                <span>123 Food Street, Flavor Town, NY 10001</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                <span>hello@zestbites.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="container mx-auto px-4 py-6 border-t border-border">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2024 ZestBites. All rights reserved.
          </p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            Back to top <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
