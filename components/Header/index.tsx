"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import menuData from "./menuData";

const Header = () => {
  // Navbar toggle
  const [navbarOpen, setNavbarOpen] = useState(false);
  const navbarToggleHandler = () => {
    setNavbarOpen(!navbarOpen);
  };

  // Sticky Navbar
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    const handleStickyNavbar = () => {
      if (window.scrollY >= 80) {
        setSticky(true);
      } else {
        setSticky(false);
      }
    };

    window.addEventListener("scroll", handleStickyNavbar);
    return () => {
      window.removeEventListener("scroll", handleStickyNavbar);
    };
  }, []);

  const usePathName = usePathname();
  // On Green Passport pages the main action is registering for the programme.
  const onPassport = usePathName.startsWith("/green-passport");

  useEffect(() => {
    setNavbarOpen(false);
  }, [usePathName]);

  return (
    <>
      <header
        className={`header fixed left-0 top-0 z-[9999] flex w-full items-center border-b border-primary/10 bg-white py-3 transition ${
          sticky ? "shadow-sticky" : "shadow-sm"
        }`}
      >
        <div className="w-full px-4 xl:px-8">
          <div className="relative -mx-4 flex items-center justify-between">
            <div className="w-40 max-w-full shrink-0 px-4 xl:mr-4 xl:w-48">
              <Link href="/" className="header-logo block w-full py-2 lg:py-1">
                <div className="relative h-14 w-full">
                  <Image
                    src="/images/logo/Ngreen-logo.png"
                    alt="nGreenTech logo"
                    fill
                    sizes="192px"
                    className="object-contain object-left"
                    priority
                  />
                </div>
              </Link>
            </div>
            <div className="flex w-full items-center justify-between px-4">
              <div>
                <button
                  onClick={navbarToggleHandler}
                  id="navbarToggler"
                  aria-label="Mobile Menu"
                  className="absolute right-4 top-1/2 block translate-y-[-50%] rounded-lg px-3 py-[6px] ring-primary focus:ring-2 lg:hidden"
                >
                  <span
                    className={`relative my-1.5 block h-0.5 w-[30px] bg-black transition-all duration-300 ${
                      navbarOpen ? " top-[7px] rotate-45" : " "
                    }`}
                  />
                  <span
                    className={`relative my-1.5 block h-0.5 w-[30px] bg-black transition-all duration-300 ${
                      navbarOpen ? "opacity-0 " : " "
                    }`}
                  />
                  <span
                    className={`relative my-1.5 block h-0.5 w-[30px] bg-black transition-all duration-300 ${
                      navbarOpen ? " top-[-8px] -rotate-45" : " "
                    }`}
                  />
                </button>
                <nav
                  id="navbarCollapse"
                  className={`navbar absolute right-0 z-30 w-[250px] rounded border border-body-color/20 bg-white px-6 py-4 duration-300 lg:visible lg:static lg:w-auto lg:border-none lg:!bg-transparent lg:p-0 lg:opacity-100 ${
                    navbarOpen
                      ? "visibility top-full opacity-100"
                      : "invisible top-[120%] opacity-0"
                  }`}
                >
                  <ul className="block lg:flex lg:space-x-2 xl:space-x-4">
                    {menuData.map((menuItem, index) => {
                      const isHome = menuItem.path === "/";
                      const isActive = isHome
                        ? usePathName === "/"
                        : usePathName.startsWith(menuItem.path);

                      return (
                        <li key={index} className="group relative">
                          <Link
                            href={menuItem.path}
                            className={`flex whitespace-nowrap py-2 text-base lg:mr-0 lg:inline-flex lg:px-0 lg:py-4 lg:text-[13px] xl:text-sm ${
                              isActive
                                ? "text-primary"
                                : "text-dark hover:text-primary"
                            }`}
                            onClick={() => {
                              setNavbarOpen(false);
                            }}
                          >
                            {menuItem.title}
                          </Link>
                        </li>
                      );
                    })}
                    <li className="lg:hidden">
                      <Link
                        href="/green-passport/login"
                        className="flex whitespace-nowrap py-2 text-base font-medium text-primary"
                        onClick={() => setNavbarOpen(false)}
                      >
                        Sign in
                      </Link>
                    </li>
                    {onPassport && (
                      <li className="lg:hidden">
                        <Link
                          href="/green-passport#register"
                          className="flex whitespace-nowrap py-2 text-base font-medium text-primary"
                          onClick={() => setNavbarOpen(false)}
                        >
                          Register
                        </Link>
                      </li>
                    )}
                  </ul>
                </nav>
              </div>
              <div className="hidden items-center justify-end gap-3 pr-16 lg:flex lg:pr-0 lg:pl-3 xl:pl-5">
                <Link
                  href="/green-passport/login"
                  className="hidden whitespace-nowrap text-sm font-medium text-dark transition hover:text-primary xl:block"
                >
                  Sign in
                </Link>
                {onPassport ? (
                  <Link
                    href="/green-passport#register"
                    className="whitespace-nowrap rounded-full border border-primary px-4 py-2.5 text-xs font-semibold uppercase tracking-wider xl:px-6 xl:text-sm text-primary transition hover:bg-primary hover:text-white"
                  >
                    Register
                  </Link>
                ) : (
                  <Link
                    href="/join-us"
                    className="whitespace-nowrap rounded-full border border-primary px-4 py-2.5 text-xs font-semibold uppercase tracking-wider xl:px-6 xl:text-sm text-primary transition hover:bg-primary hover:text-white"
                  >
                    Join us
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
