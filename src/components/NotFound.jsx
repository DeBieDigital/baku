import Header from "./Header";
import Footer from "./Footer";
import DienstKaart from "./diensten/DienstKaart";
import { ContactCta } from "./diensten/DienstPagina";
import { diensten } from "./diensten/dienstenData";

export default function NotFound() {
  return (
    <div className="bg-white">
      <Header />
      <main>
        <div className="mx-auto max-w-2xl px-6 py-12 lg:max-w-7xl lg:py-20 xl:px-0">
          <p className="text-sm font-medium text-bakublue">Foutcode 404</p>
          <h1 className="mt-2 text-pretty text-4xl font-semibold tracking-tight text-gray-900 sm:text-5xl">
            Deze pagina bestaat niet (meer)
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-gray-900 font-light">
            De pagina die je zoekt is verplaatst of bestaat niet. Ga terug naar
            de{" "}
            <a href="/" className="text-bakublue underline hover:no-underline">
              homepage
            </a>{" "}
            of bekijk hieronder wat we voor je kunnen maken.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {diensten.map((dienst) => (
              <DienstKaart key={dienst.slug} dienst={dienst} />
            ))}
          </div>

          <ContactCta
            titel="Toch iets anders zoeken?"
            tekst="Bel of mail ons gerust. Je spreekt direct met de vakman die jouw opdracht maakt."
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
