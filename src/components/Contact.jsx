import { useState } from "react";
import DiagonalButton from "./ui/DiagonalButton";
import { Envelope, Phone } from "@phosphor-icons/react";
import UnderlinedHeading from "./ui/UnderlinedHeading";
import { business, werkgebiedTekst } from "../seo/business";

const CONTACT_ENDPOINT = "/api/contact/send";

const EMPTY_FORM = {
  naam: "",
  email: "",
  telefoon: "",
  bericht: "",
  // Honeypot, hidden from visitors. Bots that fill it are ignored server-side.
  website: "",
};

const FIELD_LABELS = {
  naam: "naam",
  email: "e-mailadres",
  telefoon: "telefoonnummer",
  bericht: "bericht",
};

const inputClass =
  "block w-full rounded-lg border border-gray-300 px-4 py-3 placeholder-gray-500 shadow-sm focus:border-bakublue focus:ring-bakublue font-light";

export default function Contact() {
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [status, setStatus] = useState(null); // 'success' | 'error' | 'invalid' | null
  const [invalidFields, setInvalidFields] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setInvalidFields([]);

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 400 && Array.isArray(result.fields)) {
        setInvalidFields(result.fields);
        setStatus("invalid");
        return;
      }

      if (!response.ok || !result.ok) {
        throw new Error(`Contact form returned ${response.status}`);
      }

      setStatus("success");
      setFormData(EMPTY_FORM);
    } catch (error) {
      console.error("Form submission error:", error);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-white max-w-7xl mx-auto" id="contact">
      <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-5 px-6 xl:px-0">
        <div className="pt-16 lg:col-span-2 lg:py-24 xl:pr-12 ">
          <div className="mx-auto max-w-lg">
            <UnderlinedHeading>Neem contact op</UnderlinedHeading>
            <p className="mt-3 text-base text-gray-900 font-light">
              Neem gerust contact met ons op via telefoon of e-mail. We staan
              klaar om al je vragen te beantwoorden en je verder te helpen met je
              project.
            </p>
            <dl className="mt-8 text-base text-gray-500">
              <div>
                <dt className="sr-only">Adres</dt>
                <dd>
                  <p>{business.straat}</p>
                  <p>
                    {business.postcode} {business.plaats}
                  </p>
                  <a
                    href={business.routeUrl}
                    className="mt-1 inline-block text-bakublue underline hover:no-underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Route plannen
                  </a>
                </dd>
              </div>
              <div className="mt-6">
                <dt className="sr-only">Telefoonnummer</dt>
                <dd className="flex">
                  <Phone size={24} className="shrink-0 text-gray-400" />
                  <a href="tel:+31629425926" className="ml-3 hover:text-bakublue">
                    +31 (0)6 29 42 59 26
                  </a>
                </dd>
              </div>
              <div className="mt-3">
                <dt className="sr-only">Email</dt>
                <dd className="flex">
                  <Envelope size={24} className="shrink-0 text-gray-400" />
                  <a
                    href="mailto:info@bakumetaal.nl"
                    className="ml-3 hover:text-bakublue"
                  >
                    info@bakumetaal.nl
                  </a>
                </dd>
              </div>
            </dl>
            <h3 className="mt-10 text-lg font-medium tracking-tight text-bakublue">
              Werkgebied
            </h3>
            <p className="mt-2 text-base text-gray-900 font-light">
              Vanuit onze werkplaats in {business.plaats} maken we onderdelen
              voor bedrijven en particulieren in {werkgebiedTekst()} en
              omgeving. Zit je verder weg? Neem gerust contact op.
            </p>
          </div>
        </div>
        <div className="bg-white py-16 lg:col-span-3 lg:py-24 lg:pl-12">
          <div className="mx-auto max-w-lg lg:max-w-none">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-y-6">
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label htmlFor="website">Laat dit veld leeg</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label htmlFor="naam" className="sr-only">
                  Naam
                </label>
                <input
                  id="naam"
                  name="naam"
                  type="text"
                  placeholder="Naam"
                  autoComplete="name"
                  maxLength={100}
                  value={formData.naam}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="sr-only">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                  maxLength={254}
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="telefoon" className="sr-only">
                  Telefoonnummer
                </label>
                <input
                  id="telefoon"
                  name="telefoon"
                  type="tel"
                  placeholder="Telefoonnummer (optioneel)"
                  autoComplete="tel"
                  maxLength={40}
                  value={formData.telefoon}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="bericht" className="sr-only">
                  Bericht
                </label>
                <textarea
                  id="bericht"
                  name="bericht"
                  rows={4}
                  placeholder="Bericht"
                  maxLength={5000}
                  value={formData.bericht}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
              <div aria-live="polite">
                {status === "success" && (
                  <p className="text-green-700 font-light">
                    Bedankt voor je bericht! We nemen snel contact met je op.
                  </p>
                )}
                {status === "invalid" && (
                  <p className="text-red-600 font-light">
                    Controleer je{" "}
                    {invalidFields
                      .map((field) => FIELD_LABELS[field] || field)
                      .join(", ")}{" "}
                    en probeer het opnieuw.
                  </p>
                )}
                {status === "error" && (
                  <p className="text-red-600 font-light">
                    Er is iets misgegaan bij het versturen. Probeer het later
                    opnieuw of mail ons direct op{" "}
                    <a
                      href="mailto:info@bakumetaal.nl"
                      className="font-medium underline"
                    >
                      info@bakumetaal.nl
                    </a>
                    .
                  </p>
                )}
              </div>
              <div>
                <DiagonalButton as="button" type="submit" disabled={loading}>
                  {loading ? "Versturen..." : "Verstuur"}
                </DiagonalButton>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
