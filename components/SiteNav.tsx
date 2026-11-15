"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";
import { nav, site } from "@/lib/content";

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const items = nav.map((n) => ({ name: n.label, link: n.href }));

  return (
    <Navbar>
      {/* desktop */}
      <NavBody>
        <NavbarLogo />
        <NavItems items={items} />
        <div className="relative z-20 flex items-center gap-3">
          <NavbarButton href={site.emailHref} target="_blank" rel="noopener noreferrer" variant="primary">
            Let&rsquo;s talk
          </NavbarButton>
        </div>
      </NavBody>

      {/* mobile */}
      <MobileNav>
        <MobileNavHeader>
          <NavbarLogo />
          <MobileNavToggle isOpen={open} onClick={() => setOpen(!open)} />
        </MobileNavHeader>
        <MobileNavMenu isOpen={open} onClose={() => setOpen(false)}>
          {items.map((item, idx) => (
            <motion.a
              key={`m-${idx}`}
              href={item.link}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="font-display text-2xl font-semibold text-ink-deep"
            >
              {item.name}
            </motion.a>
          ))}
          <NavbarButton
            href={site.emailHref} target="_blank" rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            variant="primary"
            className="mt-2 w-full"
          >
            Let&rsquo;s talk
          </NavbarButton>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
