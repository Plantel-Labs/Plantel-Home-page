import { useState } from "react";

const sideLinks = [
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/planteldeduvidas/",
    imageSrc: "/images/sidebar-instagram.svg",
  },
  {
    id: "discord",
    label: "Discord",
    href: "https://discord.gg/dbKeAz6Y",
    imageSrc: "/images/sidebar-discord.svg",
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@PlanteldeDuvidas",
    imageSrc: "/images/sidebar-youtube.svg",
  },
  {
    id: "telegram",
    label: "Telegram",
    href: "https://t.me/plantelduvidas",
    imageSrc: "/images/sidebar-telegram.svg",
  },
];

export default function SideNavbar() {
  const [hoveredLink, setHoveredLink] = useState(null);

  return (
    <nav className="navbar">
      <ul>
        {sideLinks.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              data-hovered={hoveredLink === link.id ? "" : undefined}
              onPointerMove={(event) => {
                if (event.pointerType !== "touch") setHoveredLink(link.id);
              }}
              onPointerLeave={() => setHoveredLink(null)}
              onClick={() => setHoveredLink(null)}
            >
              <img src={link.imageSrc} width="24" height="24" alt="" />
              <span>{link.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
