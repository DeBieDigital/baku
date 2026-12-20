import DienstPagina from "./DienstPagina";
import DienstenOverzicht from "./DienstenOverzicht";
import { dienstSlugFromPath } from "./dienstenData";

export default function DienstenRoute({ pathname }) {
  const slug = dienstSlugFromPath(pathname);
  return slug ? <DienstPagina slug={slug} /> : <DienstenOverzicht />;
}
