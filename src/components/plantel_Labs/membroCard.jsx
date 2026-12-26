import {
  LinkedinIcon,
  GithubIcon,
  InstagramIcon,
  LattesIcon
} from "../icons/Icons";

const redesConfig = {
  linkedin: {
    Icon: LinkedinIcon,
    label: "LinkedIn"
  },
  github: {
    Icon: GithubIcon,
    label: "GitHub"
  },
  instagram: {
    Icon: InstagramIcon,
    label: "Instagram"
  },
  lattes: {
    Icon: LattesIcon,
    label: "Currículo Lattes"
  }
};

export default function MembroCard({ membro }) {

  return (
    <article className="plab-member">

      <div className="plab-member__photo">
        <img
          src={membro.foto}
          alt={membro.nome}
          loading="lazy"
        />
      </div>

      <div className="plab-member__content">

        <h3>{membro.nome}</h3>

        <span className="plab-member__role">
          {membro.cargo}
        </span>

        <p>{membro.descricao}</p>

        <div className="plab-member__social">

          {Object.entries(membro.redes ?? {}).map(([rede, url]) => {

            const config = redesConfig[rede];

            if (!url || !config) return null;

            const { Icon, label } = config;

            return (
              <a
                key={rede}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="plab-member__social-link"
                aria-label={`${label} de ${membro.nome}`}
                title={label}
              >
                <Icon />
              </a>
            );
          })}

        </div>

      </div>

    </article>
  );
}