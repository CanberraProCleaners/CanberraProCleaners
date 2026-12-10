import { useEffect, useState } from "react";
import {
  Armchair,
  Bath,
  BedDouble,
  Blinds,
  Building2,
  Car,
  Droplets,
  Home,
  KeyRound,
  Layers,
  Sofa,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  ADDON_SERVICES,
  BLOG_ARTICLES,
  BUSINESS,
  SERVICE_TILES,
  type ServiceTile,
} from "./data/business";
import { Header } from "./components/Header";
import { QuoteForm } from "./components/QuoteForm";
import { BeforeAfterSlider } from "./components/BeforeAfterSlider";
import { WhatsAppChatbot } from "./components/WhatsAppChatbot";
import { BrandLogo } from "./components/BrandLogo";
import {
  buildAppUrl,
  getRouteTitle,
  resolveBaseAndRoute,
  type KnownRoute,
} from "./utils/routing";
import { deliverReviewSubmission } from "./utils/formDelivery";
import carpetBeforeImg from "./assets/images/carpet_before_clean_1795539883056.jpg";
import carpetAfterImg from "./assets/images/carpet_after_clean_1795539883590.jpg";
import tileBeforeImg from "./assets/images/tile_before_clean_1795540634959.jpg";
import tileAfterImg from "./assets/images/tile_after_clean_1795540635017.jpg";

interface ReviewItem {
  name: string;
  suburb: string;
  rating: number;
  text: string;
}

function ServiceIcon({ icon }: { icon: ServiceTile["icon"] }) {
  const cls = "w-[34px] h-[34px] text-[#1D4ED8] mb-2.5";
  switch (icon) {
    case "key":
      return <KeyRound className={cls} strokeWidth={1.7} />;
    case "carpet":
      return <Sparkles className={cls} strokeWidth={1.7} />;
    case "house":
      return <Home className={cls} strokeWidth={1.7} />;
    case "office":
      return <Building2 className={cls} strokeWidth={1.7} />;
    case "tile":
      return <Bath className={cls} strokeWidth={1.7} />;
    case "sofa":
      return <Sofa className={cls} strokeWidth={1.7} />;
    case "bed":
      return <BedDouble className={cls} strokeWidth={1.7} />;
    case "chair":
      return <Armchair className={cls} strokeWidth={1.7} />;
    case "rug":
      return <Layers className={cls} strokeWidth={1.7} />;
    case "curtain":
      return <Blinds className={cls} strokeWidth={1.7} />;
    case "flood":
      return <Droplets className={cls} strokeWidth={1.7} />;
    case "car":
      return <Car className={cls} strokeWidth={1.7} />;
    case "tool":
      return <Wrench className={cls} strokeWidth={1.7} />;
  }
}

function WhatsAppSvg({ className = "w-[34px] h-[34px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <circle cx="16" cy="16" r="16" fill="#fff" />
      <path
        fill="#25d366"
        d="M16 5.5a10.4 10.4 0 0 0-8.9 15.7L5.5 26.5l5.4-1.4A10.4 10.4 0 1 0 16 5.5zm0 18.9c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.2.8.9-3.1-.2-.3a8.5 8.5 0 1 1 7.2 4zm4.7-6.4c-.3-.1-1.5-.7-1.8-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1a7 7 0 0 1-3.5-3c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"
      />
    </svg>
  );
}

export default function App() {
  const [{ basePrefix, route: initialRoute }] = useState(() =>
    resolveBaseAndRoute(window.location.pathname, window.location.search, window.location.hash)
  );
  const [currentPath, setCurrentPath] = useState<KnownRoute>(initialRoute);
  const linkHref = (path: string) => buildAppUrl(basePrefix, path);
  const [selectedService, setSelectedService] = useState("");
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  // Review form state
  const [revName, setRevName] = useState("");
  const [revSuburb, setRevSuburb] = useState("");
  const [revRating, setRevRating] = useState("5");
  const [revText, setRevText] = useState("");
  const [revMsg, setRevMsg] = useState("");
  const [revSending, setRevSending] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    document.title = getRouteTitle(currentPath);
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) {
      const host = window.location.hostname.toLowerCase();
      const baseOrigin =
        host === "canberraprocleaners.com.au" || host === "www.canberraprocleaners.com.au"
          ? "https://canberraprocleaners.com.au"
          : window.location.origin;
      canonicalEl.href = `${baseOrigin}${buildAppUrl(basePrefix, currentPath)}`;
    }
  }, [basePrefix, currentPath]);

  useEffect(() => {
    const onPopState = () => {
      const { route } = resolveBaseAndRoute(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      setCurrentPath(route);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (pathWithHash: string) => {
    const [rawPath, hash] = pathWithHash.split("#");
    const { route: targetPath } = resolveBaseAndRoute(rawPath || "/");
    const targetUrl = buildAppUrl(basePrefix, pathWithHash);
    const currentFullPath = `${window.location.pathname}${window.location.hash}`;
    if (currentFullPath !== targetUrl) {
      window.history.pushState({}, "", targetUrl);
    }
    setCurrentPath(targetPath);

    if (hash) {
      setTimeout(() => {
        const el =
          document.getElementById(hash) ||
          (hash === "quote" ? document.getElementById("quote-form") : null);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const redirectToQuote = (serviceName?: string) => {
    if (serviceName) {
      setSelectedService(serviceName);
    }
    const formOnPage = document.getElementById("quote-form");
    if (formOnPage) {
      setFocusTrigger((prev) => prev + 1);
      formOnPage.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      navigate("/contact#quote");
      setTimeout(() => setFocusTrigger((prev) => prev + 1), 150);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = revName.trim();
    const trimmedSuburb = revSuburb.trim();
    const trimmedText = revText.trim();
    if (!trimmedName || !trimmedText || revSending) return;

    setRevSending(true);
    setRevMsg("");
    try {
      await deliverReviewSubmission({
        name: trimmedName,
        suburb: trimmedSuburb,
        rating: revRating || "5",
        text: trimmedText,
      });
    } finally {
      setReviews((prev) => [
        {
          name: trimmedName,
          suburb: trimmedSuburb,
          rating: Number(revRating) || 5,
          text: trimmedText,
        },
        ...prev,
      ]);
      setRevName("");
      setRevSuburb("");
      setRevRating("5");
      setRevText("");
      setRevMsg("Thank you for your review! We really appreciate your feedback.");
      setRevSending(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BUSINESS.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const CtaBanner = () => (
    <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] text-white text-center py-10 sm:py-14 px-4 sm:px-5">
      <div className="max-w-[1120px] mx-auto">
        <h2 className="font-display text-[1.45rem] sm:text-[2.1rem] font-bold text-white mb-2.5">
          Ready for a spotless result?
        </h2>
        <p className="text-[#DBEAFE] max-w-xl mx-auto mb-6 text-[14.5px] sm:text-base">
          Get a free quote today. We will call you shortly with an exact price.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-xs sm:max-w-none mx-auto">
          <a
            href={linkHref("/contact#quote")}
            onClick={(e) => {
              e.preventDefault();
              redirectToQuote();
            }}
            className="inline-flex items-center justify-center min-h-[44px] bg-white hover:bg-blue-50 text-[#0B2545] font-semibold px-6 py-3 rounded-md transition-colors"
          >
            Get a free quote
          </a>
          <a
            href={BUSINESS.whatsappDefaultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[44px] bg-transparent hover:bg-white/10 text-white border-2 border-white font-semibold px-6 py-2.5 rounded-md transition-colors"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );

  const renderServicesGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-7">
      {SERVICE_TILES.map((tile) =>
        tile.route ? (
          <a
            key={tile.id}
            href={linkHref(tile.route)}
            onClick={(e) => {
              e.preventDefault();
              navigate(tile.route!);
            }}
            className="block bg-white border border-[#DCE6F2] border-t-4 border-t-[#1D4ED8] rounded-lg p-[22px] text-inherit hover:shadow-[0_8px_22px_rgba(11,37,69,0.12)] transition-shadow"
          >
            <ServiceIcon icon={tile.icon} />
            <h3 className="font-display text-[1.15rem] font-bold text-[#0B2545] mb-2">
              {tile.title}
            </h3>
            <p className="text-slate-600 text-[0.95rem] m-0">{tile.description}</p>
            <span className="block mt-2.5 text-[#1D4ED8] font-semibold text-[0.9rem]">
              Learn more
            </span>
          </a>
        ) : (
          <div
            key={tile.id}
            className="block bg-white border border-[#DCE6F2] border-t-4 border-t-[#1D4ED8] rounded-lg p-[22px]"
          >
            <ServiceIcon icon={tile.icon} />
            <h3 className="font-display text-[1.15rem] font-bold text-[#0B2545] mb-2">
              {tile.title}
            </h3>
            <p className="text-slate-600 text-[0.95rem] m-0">{tile.description}</p>
          </div>
        )
      )}
    </div>
  );

  const renderAddonsSection = (isAlt = true) => (
    <section className={`${isAlt ? "bg-[#F3F7FD]" : "bg-white"} py-10 sm:py-16 px-4 sm:px-5`}>
      <div className="max-w-[1120px] mx-auto">
        <h2 className="font-display text-2xl sm:text-[2.1rem] font-bold text-[#0B2545] mb-2">
          Popular add-on services
        </h2>
        <p className="text-slate-600 max-w-[62ch]">
          Add any of these to your booking so everything is done in one visit.
        </p>
        <div className="flex flex-wrap gap-2.5 mt-5">
          {ADDON_SERVICES.map((addon) => (
            <span
              key={addon}
              className="bg-white border border-[#DCE6F2] rounded-[30px] px-4 py-2 text-[0.92rem] text-[#0B2545]"
            >
              {addon}
            </span>
          ))}
        </div>
        <p className="mt-6 mb-0">
          <a
            href={linkHref("/contact#quote")}
            onClick={(e) => {
              e.preventDefault();
              redirectToQuote("Add-on services");
            }}
            className="inline-block bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold px-6 py-3 rounded-md transition-colors"
          >
            Ask for an add-on quote
          </a>
        </p>
      </div>
    </section>
  );

  const renderReviewsGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-7">
      {reviews.length > 0 ? (
        reviews.map((rev, idx) => (
          <div
            key={`${rev.name}-${idx}`}
            className="bg-white border border-[#DCE6F2] border-t-4 border-t-[#1D4ED8] rounded-lg p-[22px]"
          >
            <div className="text-[#1D4ED8] tracking-[2px] text-[1.1rem] mb-1">
              {"★".repeat(rev.rating)}
            </div>
            <p className="text-slate-600 text-[0.95rem] mb-3">{rev.text}</p>
            <span className="block text-[#0B2545] font-bold text-sm">{rev.name}</span>
            <small className="text-slate-500 text-xs">
              {rev.suburb ? `${rev.suburb}, ` : ""}Canberra
            </small>
          </div>
        ))
      ) : (
        <div className="bg-white border border-[#DCE6F2] border-t-4 border-t-[#1D4ED8] rounded-lg p-[22px]">
          <h3 className="font-display text-[1.15rem] font-bold text-[#0B2545] mb-2">
            Be our first reviewer
          </h3>
          <p className="text-slate-600 text-[0.95rem] m-0">
            We are new, and your feedback means a lot. Use the form below to share your experience.
          </p>
        </div>
      )}
    </div>
  );

  const renderMainContent = () => {
    // Blog article routes
    const blogArticle = BLOG_ARTICLES.find((a) => a.slug === currentPath);
    if (blogArticle) {
      return (
        <>
          <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
            <div className="max-w-[1120px] mx-auto">
              <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                {blogArticle.title}
              </h1>
              <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">{blogArticle.summary}</p>
            </div>
          </section>
          <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
            <div className="max-w-[760px] mx-auto space-y-4 text-slate-700">
              {blogArticle.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <p className="pt-2">
                <a
                  href={linkHref("/contact#quote")}
                  onClick={(e) => {
                    e.preventDefault();
                    redirectToQuote();
                  }}
                  className="inline-block bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold px-6 py-3 rounded-md transition-colors"
                >
                  Get a free quote
                </a>
              </p>
              <p>
                <a
                  href={linkHref("/blog")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/blog");
                  }}
                  className="text-[#1D4ED8] font-medium hover:underline"
                >
                  Back to all articles
                </a>
              </p>
            </div>
          </section>
          <CtaBanner />
        </>
      );
    }

    switch (currentPath) {
      case "/services":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Cleaning services in Canberra
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Homes, rentals and workplaces: pick a service to learn more or ask for a free
                  quote.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto">{renderServicesGrid()}</div>
            </section>
            {renderAddonsSection(true)}
            <CtaBanner />
          </>
        );

      case "/end-of-lease-cleaning-canberra":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  End of lease cleaning in Canberra
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Moving out is stressful enough. Our end of lease cleaning covers the whole
                  property to the standard property managers expect, so you can hand back the keys
                  with confidence and aim for your full bond back.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-3">
                    What is included
                  </h2>
                  <ul className="space-y-2.5 pl-0 list-none text-slate-700 mb-6">
                    {[
                      "Kitchen: oven, rangehood, cupboards, benchtops, sink and splashback",
                      "Bathrooms: shower, tiles and grout, vanity, mirrors and toilet",
                      "Living areas and bedrooms: skirting boards, doors, light switches, wardrobes and window tracks",
                      "Floors: vacuuming, mopping and optional carpet steam cleaning",
                      "Optional extras: balcony, garage, inside windows and wall spot wash",
                    ].map((item) => (
                      <li key={item} className="pl-7 relative">
                        <span className="absolute left-0 top-1.5 w-3.5 h-2 border-l-[3px] border-b-[3px] border-[#1D4ED8] -rotate-45" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-2">
                    Good to know
                  </h2>
                  <p className="text-slate-600 mb-4">
                    Book your clean a few days before the final inspection. That leaves time to fix
                    anything the agent points out. We offer a bond back guarantee, so tell us quickly
                    if something is missed and we will return to make it right.
                  </p>
                  <p>
                    <a
                      href={linkHref("/services")}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/services");
                      }}
                      className="text-[#1D4ED8] font-medium hover:underline"
                    >
                      See all our cleaning services
                    </a>
                  </p>
                </div>
                <QuoteForm
                  selectedService={selectedService || "End of lease cleaning"}
                  onServiceChange={setSelectedService}
                  focusTrigger={focusTrigger}
                />
              </div>
            </section>
            <CtaBanner />
          </>
        );

      case "/carpet-cleaning-canberra":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Carpet steam cleaning in Canberra
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Our hot water extraction removes the dirt that vacuuming leaves behind. It lifts
                  stains, freshens odours and helps your carpet last longer, using eco-friendly
                  products that are safe for kids and pets.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-3">
                    What is included
                  </h2>
                  <ul className="space-y-2.5 pl-0 list-none text-slate-700 mb-6">
                    {[
                      "Pre-vacuum and treatment of stains and high-traffic areas",
                      "Hot water steam extraction through every room",
                      "Pet odour and flea treatment (optional add-on)",
                      "Deodorising, sanitising and fabric protector (optional add-ons)",
                      "Fast drying so you can use your rooms again soon",
                    ].map((item) => (
                      <li key={item} className="pl-7 relative">
                        <span className="absolute left-0 top-1.5 w-3.5 h-2 border-l-[3px] border-b-[3px] border-[#1D4ED8] -rotate-45" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-2">
                    Good to know
                  </h2>
                  <p className="text-slate-600 mb-4">
                    Most homes benefit from a steam clean every 6 to 12 months. Homes with children,
                    pets or allergy sufferers do best every 6 months. Special offer: 2 rooms for
                    $115, 3 rooms for $135.
                  </p>
                  <p>
                    <a
                      href={linkHref("/services")}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/services");
                      }}
                      className="text-[#1D4ED8] font-medium hover:underline"
                    >
                      See all our cleaning services
                    </a>
                  </p>
                </div>
                <QuoteForm
                  selectedService={selectedService || "Carpet steam cleaning"}
                  onServiceChange={setSelectedService}
                  focusTrigger={focusTrigger}
                />
              </div>
            </section>
            <CtaBanner />
          </>
        );

      case "/house-cleaning-canberra":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  House cleaning in Canberra
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Get your weekends back. We clean your home to a routine that suits you, from a
                  one-off deep clean to weekly or fortnightly visits, so you come home to a fresh,
                  tidy space.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-3">
                    What is included
                  </h2>
                  <ul className="space-y-2.5 pl-0 list-none text-slate-700 mb-6">
                    {[
                      "Kitchens: benchtops, sink, stovetop and appliance exteriors",
                      "Bathrooms: shower, bath, toilet, basins and mirrors",
                      "Dusting, wiping and cleaning of surfaces and fittings",
                      "Vacuuming and mopping of all floors",
                      "Add-ons: oven, fridge, windows, balcony and more",
                    ].map((item) => (
                      <li key={item} className="pl-7 relative">
                        <span className="absolute left-0 top-1.5 w-3.5 h-2 border-l-[3px] border-b-[3px] border-[#1D4ED8] -rotate-45" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-2">
                    Good to know
                  </h2>
                  <p className="text-slate-600 mb-4">
                    Tell us your rooms, your priorities and how often you would like us to visit. We
                    will give you a clear quote and arrange a time that works for you.
                  </p>
                  <p>
                    <a
                      href={linkHref("/services")}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/services");
                      }}
                      className="text-[#1D4ED8] font-medium hover:underline"
                    >
                      See all our cleaning services
                    </a>
                  </p>
                </div>
                <QuoteForm
                  selectedService={selectedService || "House cleaning"}
                  onServiceChange={setSelectedService}
                  focusTrigger={focusTrigger}
                />
              </div>
            </section>
            <CtaBanner />
          </>
        );

      case "/commercial-cleaning-canberra":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Office and commercial cleaning in Canberra
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  A clean workplace helps your team and impresses your clients. We clean offices,
                  strata buildings, childcare centres and retail spaces on a schedule that suits
                  you, including after hours.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-3">
                    What is included
                  </h2>
                  <ul className="space-y-2.5 pl-0 list-none text-slate-700 mb-6">
                    {[
                      "Daily, weekly or fortnightly cleaning schedules",
                      "Desks, kitchens, bathrooms and shared areas",
                      "High-touch surface sanitising",
                      "Commercial carpet and floor cleaning",
                      "Window cleaning and extra jobs on request",
                    ].map((item) => (
                      <li key={item} className="pl-7 relative">
                        <span className="absolute left-0 top-1.5 w-3.5 h-2 border-l-[3px] border-b-[3px] border-[#1D4ED8] -rotate-45" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-2">
                    Good to know
                  </h2>
                  <p className="text-slate-600 mb-4">
                    Every workplace is different, so we visit, agree on a scope and give you a
                    fixed, clear price. Contact us for a free quote.
                  </p>
                  <p>
                    <a
                      href={linkHref("/services")}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/services");
                      }}
                      className="text-[#1D4ED8] font-medium hover:underline"
                    >
                      See all our cleaning services
                    </a>
                  </p>
                </div>
                <QuoteForm
                  selectedService={selectedService || "Office and commercial cleaning"}
                  onServiceChange={setSelectedService}
                  focusTrigger={focusTrigger}
                />
              </div>
            </section>
            <CtaBanner />
          </>
        );

      case "/about":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  About {BUSINESS.name}
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Local, reliable and easy to book.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-3">
                    A local team you can rely on
                  </h2>
                  <p className="text-slate-600 mb-4">
                    We are a Canberra &amp; Tralee cleaning company serving tenants, landlords,
                    families and businesses from our base at {BUSINESS.address}. We started with a
                    simple goal: spotless results, fair prices and an easy booking process.
                  </p>
                  <p className="text-slate-600 mb-6">
                    Whether you need an urgent same day clean, a full end of lease clean or regular
                    cleaning for your office, our team arrives on time between 8:00 AM and 8:00 PM,
                    brings the right equipment and treats your property with care.
                  </p>
                  <a
                    href={linkHref("/contact")}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/contact");
                    }}
                    className="inline-block bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold px-6 py-3 rounded-md transition-colors"
                  >
                    Talk to our team
                  </a>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0B2545] mb-3">
                    What you can expect
                  </h3>
                  <ul className="space-y-2.5 pl-0 list-none text-slate-700">
                    {[
                      "Friendly, uniformed cleaners who arrive on time",
                      "Clear quotes with no hidden extras",
                      "Eco-friendly products safe for kids and pets",
                      "A satisfaction guarantee on every job",
                      "One team for homes, rentals and workplaces",
                    ].map((item) => (
                      <li key={item} className="pl-7 relative">
                        <span className="absolute left-0 top-1.5 w-3.5 h-2 border-l-[3px] border-b-[3px] border-[#1D4ED8] -rotate-45" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-[#F3F7FD]">
              <div className="max-w-[1120px] mx-auto">
                <h2 className="font-display text-2xl sm:text-[2.1rem] font-bold text-[#0B2545] mb-2">
                  Where we work
                </h2>
                <p className="text-slate-600 max-w-[62ch] m-0">
                  Working across whole Canberra ACT, Tralee NSW 2620 and Queanbeyan.
                </p>
              </div>
            </section>
            <CtaBanner />
          </>
        );

      case "/blog":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Cleaning tips and advice
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Practical help for Canberra tenants, homeowners and business owners.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
                {BLOG_ARTICLES.map((art) => (
                  <a
                    key={art.slug}
                    href={linkHref(art.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(art.slug);
                    }}
                    className="block bg-white border border-[#DCE6F2] border-t-4 border-t-[#1D4ED8] rounded-lg p-[22px] text-inherit hover:shadow-[0_8px_22px_rgba(11,37,69,0.12)] transition-shadow"
                  >
                    <h3 className="font-display text-[1.15rem] font-bold text-[#0B2545] mb-2">
                      {art.title}
                    </h3>
                    <p className="text-slate-600 text-[0.95rem] m-0">{art.summary}</p>
                    <span className="block mt-2.5 text-[#1D4ED8] font-semibold text-[0.9rem]">
                      Read article
                    </span>
                  </a>
                ))}
              </div>
            </section>
            <CtaBanner />
          </>
        );

      case "/reviews":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Customer reviews
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Real feedback from Canberra homes, tenants and businesses.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto">
                {renderReviewsGrid()}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start mt-9">
                  <div className="bg-white rounded-[10px] p-4 sm:p-[26px] shadow-[0_10px_30px_rgba(11,37,69,0.14)] border border-[#DCE6F2]">
                    <h2 className="font-display text-[1.45rem] font-bold text-[#0B2545] mb-1">
                      Leave a review
                    </h2>
                    <form onSubmit={handleReviewSubmit}>
                      <label className="block font-semibold text-[0.9rem] text-[#0B2545] mt-3">
                        Your name
                        <input
                          required
                          value={revName}
                          onChange={(e) => setRevName(e.target.value)}
                          className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm"
                        />
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block font-semibold text-[0.9rem] text-[#0B2545] mt-3">
                          Suburb
                          <input
                            value={revSuburb}
                            onChange={(e) => setRevSuburb(e.target.value)}
                            className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm"
                          />
                        </label>
                        <label className="block font-semibold text-[0.9rem] text-[#0B2545] mt-3">
                          Rating
                          <select
                            value={revRating}
                            onChange={(e) => setRevRating(e.target.value)}
                            className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm bg-white"
                          >
                            <option value="5">5</option>
                            <option value="4">4</option>
                            <option value="3">3</option>
                            <option value="2">2</option>
                            <option value="1">1</option>
                          </select>
                        </label>
                      </div>
                      <label className="block font-semibold text-[0.9rem] text-[#0B2545] mt-3">
                        Your review
                        <textarea
                          rows={4}
                          required
                          value={revText}
                          onChange={(e) => setRevText(e.target.value)}
                          className="block w-full mt-1 px-3 py-2.5 border border-[#C3D3E6] rounded-md text-base sm:text-sm"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={revSending}
                        className="w-full min-h-[46px] mt-[18px] bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold py-3 px-6 rounded-md text-base cursor-pointer"
                      >
                        {revSending ? "Sending..." : "Send my review"}
                      </button>
                      {revMsg && (
                        <p role="status" className="mt-3 text-sm font-semibold text-[#14723a]">
                          {revMsg}
                        </p>
                      )}
                    </form>
                    <p className="text-[0.85rem] text-slate-500 mt-3 mb-0">
                      With your permission, we may show your review on this website.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-2">
                      Your feedback matters
                    </h2>
                    <p className="text-slate-600">
                      Reviews help other Canberra customers choose a cleaner they can trust. It
                      only takes a minute.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        );

      case "/contact":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Contact us
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  Free quotes, same day bookings and friendly advice.
                </p>
              </div>
            </section>
            <section id="quote" className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B2545] mb-2">
                    Get in touch
                  </h2>
                  <p className="text-slate-600 mb-5">
                    Call, message or send a quote request. We usually reply within the hour during
                    opening times (8:00 AM to 8:00 PM).
                  </p>
                  <ul className="list-none p-0 m-0 mb-5 divide-y divide-[#DCE6F2] text-slate-700">
                    <li className="py-3">
                      <strong className="text-[#0B2545]">Phone:</strong>{" "}
                      <a
                        href={BUSINESS.phoneHref}
                        className="text-[#1D4ED8] hover:underline tabular-nums"
                      >
                        {BUSINESS.phoneDisplay}
                      </a>
                    </li>
                    <li className="py-3">
                      <strong className="text-[#0B2545]">WhatsApp:</strong>{" "}
                      <a
                        href={BUSINESS.whatsappDefaultUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1D4ED8] hover:underline"
                      >
                        Chat with us
                      </a>
                    </li>
                    <li className="py-3 flex flex-wrap items-center gap-2 min-w-0">
                      <strong className="text-[#0B2545] shrink-0">Email:</strong>{" "}
                      <a
                        href={`mailto:${BUSINESS.email}`}
                        className="text-[#1D4ED8] hover:underline break-all min-w-0"
                      >
                        {BUSINESS.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="text-xs font-semibold px-2.5 py-1 min-h-[34px] rounded border border-blue-200 text-[#1D4ED8] hover:bg-blue-50 cursor-pointer shrink-0"
                      >
                        {emailCopied ? "Copied" : "Copy"}
                      </button>
                    </li>
                    <li className="py-3">
                      <strong className="text-[#0B2545]">Address:</strong> {BUSINESS.address}
                    </li>
                    <li className="py-3 tabular-nums">
                      <strong className="text-[#0B2545]">Hours:</strong> {BUSINESS.hoursFull}
                    </li>
                  </ul>

                  <iframe
                    className="w-full h-[220px] sm:h-[260px] border border-[#DCE6F2] rounded-lg"
                    title={`Map of ${BUSINESS.address}`}
                    loading="lazy"
                    src="https://www.google.com/maps?q=2+Zornia+Street,+Tralee+NSW+2620&output=embed"
                  />
                </div>

                <QuoteForm
                  selectedService={selectedService}
                  onServiceChange={setSelectedService}
                  focusTrigger={focusTrigger}
                />
              </div>
            </section>
          </>
        );

      case "/privacy":
        return (
          <>
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] py-9 sm:py-12 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto">
                <h1 className="font-display text-[1.6rem] sm:text-[2.6rem] font-bold text-white mb-2 leading-tight">
                  Privacy policy
                </h1>
                <p className="text-[#DBEAFE] max-w-[62ch] m-0 text-[14.5px] sm:text-base">
                  How we handle your personal information.
                </p>
              </div>
            </section>
            <section className="py-10 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[760px] mx-auto space-y-5 text-slate-700">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B2545] mb-1">
                    What we collect
                  </h2>
                  <p>
                    When you request a quote or leave a review, we collect the details you give us,
                    such as your name, phone number, email address, address and the service you
                    want.
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B2545] mb-1">
                    How we use it
                  </h2>
                  <p>
                    We use your details to contact you, prepare quotes, carry out cleaning work and
                    improve our service. We do not sell your information.
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B2545] mb-1">
                    Third parties
                  </h2>
                  <p>
                    Website forms are delivered to us securely. If you message us on WhatsApp,
                    WhatsApp&rsquo;s own privacy policy applies.
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B2545] mb-1">
                    Access and corrections
                  </h2>
                  <p>
                    You can ask to see or correct the information we hold about you by emailing{" "}
                    <a
                      href={`mailto:${BUSINESS.email}`}
                      className="text-[#1D4ED8] hover:underline"
                    >
                      {BUSINESS.email}
                    </a>
                    .
                  </p>
                </div>
                <p className="text-sm text-slate-500">Last updated: 2026.</p>
              </div>
            </section>
          </>
        );

      default:
        // HOME PAGE — clean, spacious, SEO-friendly, with Get a Quote above the fold
        return (
          <>
            {/* HERO SECTION */}
            <section className="bg-gradient-to-br from-[#0B2545] to-[#16427A] text-white py-8 sm:py-11 lg:py-14 px-4 sm:px-5">
              <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-[1.02fr_0.98fr] gap-7 lg:gap-12 items-center">
                <div>
                  <h1 className="font-display text-[1.6rem] sm:text-[2.25rem] lg:text-[2.6rem] font-bold text-white leading-[1.16] mb-3.5">
                    Trusted cleaning services in Canberra for homes, tenants and offices
                  </h1>
                  <p className="text-[#DBEAFE] max-w-[50ch] mb-5 text-[14.5px] sm:text-base leading-relaxed">
                    Get a free quote and book a same day clean when you need one.
                  </p>
                  <ul className="list-none p-0 m-0 space-y-2 text-[13.5px] sm:text-[15px] text-[#EFF6FF]">
                    {[
                      "100% bond-back & satisfaction guarantee",
                      "Safe, non-toxic products for kids and pets",
                      "Uniformed, insured Canberra cleaners",
                    ].map((tick) => (
                      <li key={tick} className="pl-6 relative">
                        <span className="absolute left-0 top-1.5 w-3 h-1.5 border-l-[2.5px] border-b-[2.5px] border-[#60A5FA] -rotate-45" />
                        {tick}
                      </li>
                    ))}
                  </ul>
                </div>

                <QuoteForm
                  selectedService={selectedService}
                  onServiceChange={setSelectedService}
                  focusTrigger={focusTrigger}
                />
              </div>
            </section>

            {/* CORE SERVICES IN CANBERRA */}
            <section className="py-12 sm:py-16 px-4 sm:px-5 bg-white">
              <div className="max-w-[1120px] mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6 sm:mb-8">
                  <div>
                    <h2 className="font-display text-[1.45rem] sm:text-[1.9rem] font-bold text-[#0B2545] m-0">
                      Our cleaning services
                    </h2>
                  </div>
                  <a
                    href={linkHref("/services")}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/services");
                    }}
                    className="inline-flex items-center min-h-[40px] sm:min-h-0 text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                  >
                    View all 13 services &rarr;
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {SERVICE_TILES.slice(0, 4).map((tile) => (
                    <a
                      key={tile.id}
                      href={linkHref(tile.route || "/services")}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(tile.route || "/services");
                      }}
                      className="block bg-white border border-[#DCE6F2] rounded-xl p-5 text-inherit hover:border-[#1D4ED8] hover:shadow-[0_8px_22px_rgba(11,37,69,0.08)] transition-all"
                    >
                      <ServiceIcon icon={tile.icon} />
                      <h3 className="font-display text-[1.06rem] font-bold text-[#0B2545] mb-1.5">
                        {tile.title}
                      </h3>
                      <p className="text-slate-600 text-[0.9rem] leading-relaxed m-0">
                        {tile.id === "carpet"
                          ? "From $115 (2 rooms) or $135 (3 rooms). Deep steam extraction."
                          : tile.description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </section>

            {/* BEFORE & AFTER PROOF */}
            <section className="py-12 sm:py-16 px-4 sm:px-5 bg-[#F3F7FD]">
              <div className="max-w-[1120px] mx-auto">
                <div className="mb-6 sm:mb-8">
                  <h2 className="font-display text-[1.45rem] sm:text-[1.9rem] font-bold text-[#0B2545] mb-1">
                    Before &amp; after results
                  </h2>
                  <p className="text-slate-600 m-0 text-[14.5px] sm:text-[15px]">
                    Slide to compare carpet steam and tile &amp; grout cleans across Canberra.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
                  <BeforeAfterSlider
                    beforeImg={carpetBeforeImg}
                    afterImg={carpetAfterImg}
                    beforeAlt="Carpet before steam cleaning in Canberra"
                    afterAlt="Carpet after steam cleaning in Canberra"
                    caption="Carpet steam cleaning: stains and ground-in dirt removed."
                  />
                  <BeforeAfterSlider
                    beforeImg={tileBeforeImg}
                    afterImg={tileAfterImg}
                    beforeAlt="Tile floor before cleaning in Canberra"
                    afterAlt="Tile floor after cleaning in Canberra"
                    caption="Tile and grout cleaning: floors and grout lines refreshed."
                  />
                </div>
                <p className="mt-7 mb-0 text-[13.5px] sm:text-sm text-slate-600">
                  Servicing Belconnen, Gungahlin, Woden, Tuggeranong, Weston Creek, Kingston,
                  Braddon, Dickson, Tralee &amp; Queanbeyan.{" "}
                  <a
                    href={linkHref("/reviews")}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate("/reviews");
                    }}
                    className="text-[#1D4ED8] font-semibold hover:underline"
                  >
                    Read reviews &rarr;
                  </a>
                </p>
              </div>
            </section>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2A33] overflow-x-clip">
      <Header currentPath={currentPath} basePrefix={basePrefix} onNavigate={navigate} />

      <main className="flex-1">{renderMainContent()}</main>

      {/* FOOTER */}
      <footer className="bg-[#0B2545] text-[#CBD5E1] pt-10 pb-6 px-4 sm:px-5 text-[0.92rem]">
        <div className="max-w-[1120px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-7 sm:gap-8">
          <div>
            <a
              href={linkHref("/")}
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
              className="flex items-center gap-3 leading-tight mb-3"
            >
              <BrandLogo size={44} variant="white" />
              <span className="font-display font-bold text-[1.08rem] text-white">
                Canberra <em className="not-italic text-[#60A5FA]">Pro Cleaners</em>
              </span>
            </a>
            <p className="text-[#CBD5E1] m-0">
              Cleaning services across Canberra, Tralee and Queanbeyan: carpet, end of lease, house
              and commercial cleaning.
            </p>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-base mb-2.5">Services</h4>
            <ul className="list-none p-0 m-0 space-y-1.5">
              <li>
                <a
                  href={linkHref("/end-of-lease-cleaning-canberra")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/end-of-lease-cleaning-canberra");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  End of lease cleaning
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/carpet-cleaning-canberra")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/carpet-cleaning-canberra");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  Carpet steam cleaning
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/house-cleaning-canberra")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/house-cleaning-canberra");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  House cleaning
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/commercial-cleaning-canberra")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/commercial-cleaning-canberra");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  Office and commercial cleaning
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-base mb-2.5">Company</h4>
            <ul className="list-none p-0 m-0 space-y-1.5">
              <li>
                <a
                  href={linkHref("/about")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/about");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  About us
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/blog")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/blog");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/reviews")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/reviews");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  Reviews
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/contact")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/contact");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  Contact
                </a>
              </li>
              <li>
                <a
                  href={linkHref("/privacy")}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/privacy");
                  }}
                  className="text-[#DBEAFE] hover:text-white hover:underline"
                >
                  Privacy policy
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-base mb-2.5">Contact</h4>
            <ul className="list-none p-0 m-0 space-y-1.5 tabular-nums">
              <li>
                <a href={BUSINESS.phoneHref} className="text-[#DBEAFE] hover:text-white hover:underline">
                  {BUSINESS.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="text-[#DBEAFE] hover:text-white hover:underline break-all"
                >
                  {BUSINESS.email}
                </a>
              </li>
              <li>{BUSINESS.address}</li>
              <li>{BUSINESS.hoursShort}</li>
            </ul>
          </div>
        </div>

        <div className="max-w-[1120px] mx-auto border-t border-white/15 mt-8 pt-5 pb-16 sm:pb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-blue-200/80">
          <span>&copy; {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</span>
          <span>100% Satisfaction &amp; Bond-Back Guarantee</span>
        </div>
      </footer>

      {/* Bottom-left Floating WhatsApp icon */}
      <a
        href={BUSINESS.whatsappDefaultUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed left-3 bottom-3 sm:left-5 sm:bottom-5 z-30 flex items-center justify-center bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-full w-11 h-11 shadow-lg transition-transform hover:scale-[1.05]"
      >
        <WhatsAppSvg className="w-7 h-7" />
      </a>

      {/* Bottom-right Floating AI Chatbot like WhatsApp */}
      <WhatsAppChatbot onRedirectToQuote={redirectToQuote} />
    </div>
  );
}
