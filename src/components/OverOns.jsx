import werkplaats from "../assets/werkplaats.webp";
import bartzw from "../assets/bart-zw.webp";
import DiagonalButton from "./ui/DiagonalButton";
import UnderlinedHeading from "./ui/UnderlinedHeading";
import { useState, useEffect } from "react";
import { useInView } from "react-intersection-observer";

const StatValue = ({ value, inView }) => {
  // Start at the final value so the prerendered HTML shows the real number;
  // the count-up animation starts from 0 once the stats scroll into view.
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let startTime;
    let animationFrame;
    const duration = 2000;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);

      const current = Math.floor(percentage * value);
      setDisplayValue(current);

      if (percentage < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [value, inView]);

  const formattedValue = displayValue.toLocaleString("nl-NL");

  const suffix = " +";

  return (
    <>
      {formattedValue}
      {suffix}
    </>
  );
};

export default function OverOns() {
  const stats = [
    { id: 1, name: "Hoogwaardige onderdelen opgeleverd", value: 10000 },
    { id: 2, name: "Tevreden en terugkerende klanten", value: 50 },
  ];

  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { ref: aboutTextRef, inView: aboutTextInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <>
      <div className="relative overflow-hidden mt-16 lg:mt-8">
        <div aria-hidden="true" className="absolute inset-0">
          <div className="absolute inset-0 mx-auto max-w-7xl overflow-hidden">
            <img
              alt=""
              src={werkplaats}
              className="size-full object-cover bg-gray-100 opacity-90 shadow-xl"
              loading="lazy"
              decoding="async"
              width="1280"
              height="960"
            />
          </div>
          <div className="absolute inset-0 bg-white/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/25" />
        </div>

        <section
          aria-labelledby="cta-heading"
          className="relative mx-auto flex max-w-7xl flex-col items-center pt-32 text-center"
        >
          <div className="mx-auto max-w-2xl lg:max-w-none">
            <h2
              id="cta-heading"
              className="text-3xl font-bold tracking-tight text-bakublue sm:text-4xl lg:text-5xl"
            >
              Wat kunnen we voor je betekenen?
            </h2>
            <p className="mx-auto mt-4 text-base text-gray-900">
              Neem contact op via{" "}
              <a href="tel:+31629425926" className="font-bold hover:underline">
                +31 6 29 42 59 26
              </a>{" "}
              of{" "}
              <a
                href="mailto:info@bakumetaal.nl"
                className="font-bold hover:underline"
              >
                info@bakumetaal.nl
              </a>
              . We helpen je graag snel verder.
            </p>
            <DiagonalButton href="tel:+31629425926" className="mt-6 w-auto">
              Neem telefonisch contact op
            </DiagonalButton>
          </div>
        </section>
      </div>
      <div className="mx-auto max-w-7xl py-16 lg:pt-32 lg:pb-24" id="over-ons">
        <div className="mx-auto max-w-2xl lg:max-w-none">
          <div className="grid grid-cols-1 items-center gap-x-16 gap-y-10 lg:grid-cols-2">
            <div className="px-6 xl:px-0">
              <UnderlinedHeading className="mt-8">Over ons</UnderlinedHeading>

              <div ref={aboutTextRef}>
                <h3
                  className="text-bakublue my-3 text-lg font-medium tracking-tight"
                  style={{
                    opacity: aboutTextInView ? 1 : 0,
                    transform: aboutTextInView
                      ? "translateY(0)"
                      : "translateY(16px)",
                    transition:
                      "opacity 0.6s ease-out 0s, transform 0.6s ease-out 0s",
                  }}
                >
                  Wie of wat is BaKu metaalbewerking?
                </h3>
                <p
                  className="my-3 text-base text-gray-900 font-light"
                  style={{
                    opacity: aboutTextInView ? 1 : 0,
                    transform: aboutTextInView
                      ? "translateY(0)"
                      : "translateY(16px)",
                    transition:
                      "opacity 0.6s ease-out 0.1s, transform 0.6s ease-out 0.1s",
                  }}
                >
                  BaKu Metaalbewerking, opgericht op 1 januari 2022, combineert
                  een levenslange passie voor metaalbewerking met vakmanschap en
                  ervaring. We bewerken materialen zoals staal, rvs, aluminium,
                  brons en diverse kunststoffen met behulp van frees- en
                  draaibanken en hebben inmiddels honderden producten op maat
                  geleverd. Klantgerichtheid en snelle levering staan centraal
                  in ons werk.
                </p>
                <h3
                  className="text-bakublue my-3 text-lg font-medium tracking-tight"
                  style={{
                    opacity: aboutTextInView ? 1 : 0,
                    transform: aboutTextInView
                      ? "translateY(0)"
                      : "translateY(16px)",
                    transition:
                      "opacity 0.6s ease-out 0.2s, transform 0.6s ease-out 0.2s",
                  }}
                >
                  Even voorstellen, Bart van Kuijk, eigenaar van BaKu
                  metaalbewerking
                </h3>
                <p
                  className="my-3 text-base text-gray-900 font-light"
                  style={{
                    opacity: aboutTextInView ? 1 : 0,
                    transform: aboutTextInView
                      ? "translateY(0)"
                      : "translateY(16px)",
                    transition:
                      "opacity 0.6s ease-out 0.3s, transform 0.6s ease-out 0.3s",
                  }}
                >
                  Sinds mijn jeugd heb ik een passie voor techniek. Na de
                  middelbare school rondde ik in 2014 de opleidingen Verspaner
                  en Constructiewerker aan het Koning Willem I College in twee
                  jaar af. Daarna behaalde ik bij het SOMA College de
                  diploma&apos;s Allround Monteur en Technicus Mobiele
                  Werktuigen. Met deze kennis startte ik mijn eigen onderneming,
                  BaKu Metaalbewerking, en maakte ik van mijn passie mijn
                  beroep.
                </p>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl">
              <img
                alt="Bart van Kuijk, eigenaar van BaKu metaalbewerking"
                src={bartzw}
                className="aspect-[3/2] w-full object-cover"
                style={{
                  maxHeight: "400px",
                  objectFit: "cover",
                  objectPosition: "center",
                }}
                loading="lazy"
                decoding="async"
                width="1200"
                height="809"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white pb-24 sm:pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <dl
            ref={ref}
            className="grid grid-cols-1 gap-x-8 gap-y-16 text-center lg:grid-cols-2"
          >
            {stats.map((stat) => {
              return (
                <div
                  key={stat.id}
                  className="mx-auto flex max-w-xs flex-col gap-y-4"
                >
                  <dt className="text-base text-gray-900 font-light">
                    {stat.name}
                  </dt>
                  <dd className="order-first text-3xl font-semibold tracking-tight text-bakublue sm:text-5xl">
                    <StatValue value={stat.value} inView={inView} />
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </>
  );
}
