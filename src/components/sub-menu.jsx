import { Link } from "gatsby"
import React, { useState } from "react"
import Clamp from "./clamp"

export default function SubMenu({ id, label, items }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav
      className="flex flex-wrap items-center justify-between bg-surface"
      aria-label={label}
    >
      <div className="block lg:hidden px-4">
        <button
          className="button button-secondary button-compact navbar-burger my-2"
          onClick={() => setIsOpen(open => !open)}
          aria-label="Menu"
          aria-controls={id}
          aria-expanded={isOpen}
        >
          <svg
            className="fill-current h-3 w-3"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Menu</title>
            <path d="M0 3h20v2H0V3zm0 6h20v2H0V9zm0 6h20v2H0v-2z"></path>
          </svg>
        </button>
      </div>

      <Clamp>
        <div
          id={id}
          className={`${isOpen ? "block" : "hidden"} w-full lg:block lg:w-auto px-4 text-inverse`}
        >
          <ul className="flex flex-col lg:flex-row lg:gap-3">
            {items.map(item => {
              const is_external = !item.link.startsWith("/")

              return (
                <li key={item.link} className="hover:text-brand-hover">
                  {is_external ? (
                    <a
                      className="block py-2 pr-4"
                      rel="noreferrer"
                      target="_blank"
                      href={item.link}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      className="block py-2 pr-4"
                      activeClassName="font-semibold text-brand-light"
                      to={item.link}
                      onClick={() => setIsOpen(false)}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </Clamp>
    </nav>
  )
}
