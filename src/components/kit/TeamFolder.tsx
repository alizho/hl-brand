import { useState, type CSSProperties } from "react";
import { ROLES, type Teammate } from "../../data/team";
import { HalftonePhoto } from "./HalftonePhoto";
import { Pill } from "./Pill";
import { Deboss } from "./Plate";
import "./TeamFolder.css";

const photo = (id: string) => `/brand/team/${id}.webp`;
const shape = (id: string) => `/brand/team/shapes/${id}.webp`;

// The about page's team: a folder about whoever is chosen, and everyone's photo.
// People are printed in halftone, each in their own ink, until you point at them.
export function TeamFolder({ team }: { team: Teammate[] }) {
  const [chosen, setChosen] = useState(0);
  const person = team[chosen];
  return (
    <div className="team">
      <div className="team-folder" aria-live="polite">
        <img className="team-folder-art" src="/brand/frames/team.webp" alt="" draggable={false} />
        {/* Their pastel, multiplied over the white square so its shading shows through. */}
        <span className="team-swatch" style={{ background: person.pastel }} />
        <img key={person.id} className="team-avatar" src={`/brand/team/avatars/${person.id}.webp`} alt="" draggable={false} />
        <div className="team-name">
          <strong>{person.name}</strong>
          <span className="team-pills">
            {person.roles.map((role) => (
              <Pill key={role} color={ROLES[role]}>
                {role}
              </Pill>
            ))}
          </span>
        </div>
        <p className="team-bio">{person.bio}</p>
        <span className="team-likes-label">
          <Deboss color="#7a7a7a">Likes:</Deboss>
        </span>
        <ul className="team-likes">
          {person.likes.map((like) => (
            <li key={like}>{like}</li>
          ))}
        </ul>
      </div>

      <div className="team-grid">
        {team.map((one, i) => (
          <button
            key={one.id}
            type="button"
            className="team-card"
            aria-pressed={i === chosen}
            aria-label={one.name}
            style={{ "--tint": one.tint } as CSSProperties}
            onPointerEnter={(e) => e.pointerType === "mouse" && setChosen(i)}
            onFocus={() => setChosen(i)}
            onClick={() => setChosen(i)}
          >
            <span className="team-photo">
              <HalftonePhoto src={photo(one.id)} shape={shape(one.id)} />
              <img src={photo(one.id)} alt="" draggable={false} />
            </span>
            <span className="team-roles">
              {one.roles.map((role) => (
                <Deboss key={role} color={`color-mix(in oklch, ${ROLES[role]}, black 20%)`}>
                  {role}
                </Deboss>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
