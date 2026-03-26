import { ReactNode } from "react";
import Navigation from "./Navigation";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>{children}</main>
      <footer className="bg-primary text-primary-foreground py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Empyrean Foods</h3>
              <p className="text-primary-foreground/80 text-sm sm:text-base">
                Premium quality foods at transparent prices. Buy retail or wholesale.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm sm:text-base">Quick Links</h4>
              <ul className="space-y-2 text-primary-foreground/80 text-sm sm:text-base">
                <li><a href="/shop" className="hover:text-primary-foreground transition-colors">Shop</a></li>
                <li><a href="/wholesale" className="hover:text-primary-foreground transition-colors">Wholesale</a></li>
                <li><a href="/about" className="hover:text-primary-foreground transition-colors">About Us</a></li>
                <li><a href="/contact" className="hover:text-primary-foreground transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm sm:text-base">Categories</h4>
              <ul className="space-y-2 text-primary-foreground/80 text-sm sm:text-base">
                <li>Lollies</li>
                <li>Chocolates</li>
                <li>Nuts</li>
                <li>Spices</li>
                <li>Teas</li>
                <li>Pulses & Lentils</li>
                <li>Organics</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm sm:text-base">Contact Info</h4>
              <div className="space-y-2 text-primary-foreground/80 text-sm sm:text-base">
                <p>232, westfield whitfords city</p>
                <p>shopping centre Hillarys</p>
                <p>Western Australia 6025</p>
                <p>Phone: +61 416 258 876</p>
                <p>Email: sales@empyreanfoods.com</p>
              </div>
            </div>
          </div>
          <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-primary-foreground/60">
            <p>&copy; 2024 Empyrean Foods. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;