import { appPath } from "@/lib/paths";
/* One quiet night picture behind a short message: not found, or an error. */
export function NightScene({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="k-simple">
      <picture className="k-simple-media" aria-hidden="true">
        <source
          media="(min-width: 700px)"
          srcSet={appPath("/brand/hero-alley-landscape.webp")}
          width={1672}
          height={941}
        />
        <img
          src={appPath("/brand/hero-alley-portrait.webp")}
          alt=""
          width={941}
          height={1672}
        />
      </picture>
      <div className="k-wrap k-simple-body">
        <h1>{title}</h1>
        <p>{text}</p>
        {children}
      </div>
    </main>
  );
}
