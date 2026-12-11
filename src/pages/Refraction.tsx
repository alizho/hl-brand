import "./Refraction.css";

// Refraction Studio is a standalone WebGL page (public/refraction.html). Here
// it runs inside the site's shell, so it sits beside the sidebar like the
// other tools; the page notices it's embedded and drops its own backdrop.
export function Refraction() {
  return (
    <div className="rf">
      <iframe className="rf-frame" src="/refraction.html?embed" title="Refraction Studio" allow="clipboard-read; clipboard-write" />
    </div>
  );
}
