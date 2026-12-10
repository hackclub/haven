import {
  about,
  cityContactLabel,
  cityEmail,
  event,
  faqCta,
  faqHeading,
  faqs,
  footerBody,
  footerLinks,
  globalSponsors,
  heroCopy,
  meta,
  navLinks,
  pastEvents,
  pastEventsHeading,
  pastEventsSafety,
  perks,
  pitchHeading,
  pitches,
  scheduleHeading,
  scheduleTbd,
  signupCopy,
  sponsorsHeading,
  stepsCta,
  stepsHeading,
  stepsSubheading,
  supporters,
  supportersHeading,
} from "./content";
import { imageDefaults, type SiteImages } from "./images";
import type { HavenEvent, SiteData, SiteDataInput } from "./types";

/**
 * Everything the page renders when nothing has been written for it — what the
 * home page shows, and the fallback each section of a city page starts from.
 */
export const defaultSiteData: SiteData = {
  meta: { title: meta.title, description: meta.description, image: meta.image },
  nav: Object.fromEntries(
    navLinks.map((link) => [link.key, link.label]),
  ) as SiteData["nav"],
  title: [...event.title],
  tagline: [...event.tagline],
  hero: {
    mapLabel: heroCopy.mapLabel,
    scrollLabel: heroCopy.scrollLabel,
    venueTbd: heroCopy.venueTbd,
    signup: { ...signupCopy },
  },
  about: { title: about.title, body: about.body, perks },
  pitch: { heading: pitchHeading, items: pitches },
  steps: {
    heading: stepsHeading,
    subheading: stepsSubheading,
    cta: stepsCta,
  },
  schedule: { heading: scheduleHeading, tbd: { ...scheduleTbd }, days: [] },
  pastEvents: {
    heading: [...pastEventsHeading],
    items: pastEvents,
    safety: pastEventsSafety,
  },
  sponsors: { heading: supportersHeading, items: supporters },
  faq: { heading: faqHeading, cta: faqCta, items: faqs },
  footer: {
    body: footerBody,
    links: Object.fromEntries(
      footerLinks.map((link) => [link.key, link.label]),
    ) as SiteData["footer"]["links"],
  },
  images: { ...imageDefaults },
  fonts: {},
};

/** Drop keys a parse left undefined so they cannot shadow a default. */
function defined<T extends object>(value: T | undefined): Partial<T> {
  if (!value) return {};
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

/**
 * Merge one city's stored copy over the defaults, section by section, so a page
 * that overrides a single heading keeps the rest of the site's writing and art.
 *
 * Anything absent falls back; the event's own name is the title, its schedule
 * stays empty (the section hides itself) until the organizers fill it in, and
 * its sponsors are just Haven's own until they add theirs.
 */
export function resolveSiteData(
  data: SiteDataInput = {},
  event: HavenEvent,
): SiteData {
  const base = defaultSiteData;

  return {
    meta: {
      // No default: the page builds one from the event name instead.
      title: data.meta?.title,
      description: data.meta?.description ?? base.meta.description,
      image: data.meta?.image ?? base.meta.image,
    },
    nav: { ...base.nav, ...defined(data.nav) },
    // Fixed: the page is named after its event, whatever the document says.
    title: [event.name],
    tagline: data.tagline ?? base.tagline,
    hero: {
      mapLabel: data.hero?.mapLabel ?? base.hero.mapLabel,
      scrollLabel: data.hero?.scrollLabel ?? base.hero.scrollLabel,
      contact: data.hero?.contact ?? cityContactLabel,
      // No account yet, no link: the address would not deliver anywhere.
      contactEmail: event.googleUsername
        ? cityEmail(event.googleUsername)
        : undefined,
      venue: event.venue,
      venueTbd: data.hero?.venueTbd ?? base.hero.venueTbd,
      venueLink: data.hero?.venueLink,
      signup: {
        placeholder:
          data.hero?.signup?.placeholder ?? base.hero.signup.placeholder,
        button: data.hero?.signup?.button ?? base.hero.signup.button,
        lang: data.hero?.signup?.lang,
      },
    },
    about: {
      title: data.about?.title ?? base.about.title,
      body: data.about?.body ?? base.about.body,
      perks: data.about?.perks ?? base.about.perks,
    },
    pitch: {
      heading: data.pitch?.heading ?? base.pitch.heading,
      items: data.pitch?.items ?? base.pitch.items,
    },
    steps: {
      heading: data.steps?.heading ?? base.steps.heading,
      subheading: data.steps?.subheading ?? base.steps.subheading,
      cta: data.steps?.cta ?? base.steps.cta,
    },
    schedule: {
      heading: data.schedule?.heading ?? base.schedule.heading,
      tbd: {
        title: data.schedule?.tbd?.title ?? base.schedule.tbd.title,
        body: data.schedule?.tbd?.body ?? base.schedule.tbd.body,
      },
      days: data.schedule?.days ?? [],
    },
    pastEvents: {
      heading: data.pastEvents?.heading ?? base.pastEvents.heading,
      items: data.pastEvents?.items ?? base.pastEvents.items,
      safety: data.pastEvents?.safety ?? base.pastEvents.safety,
    },
    sponsors: {
      // A city's sponsors are its own, so the home page's stand-ins are not a
      // default here. Haven-wide sponsors follow them on every page.
      heading: data.sponsors?.heading ?? sponsorsHeading,
      items: [
        ...(data.sponsors?.items ?? []).filter(
          (item) =>
            !globalSponsors.some(
              ({ match }) => match.test(item.name) || match.test(item.href),
            ),
        ),
        ...globalSponsors.map(({ name, image, href }) => ({
          name,
          image,
          href,
        })),
      ],
    },
    faq: {
      heading: data.faq?.heading ?? base.faq.heading,
      cta: data.faq?.cta ?? base.faq.cta,
      items: data.faq?.items ?? base.faq.items,
    },
    footer: {
      body: data.footer?.body ?? base.footer.body,
      links: { ...base.footer.links, ...defined(data.footer?.links) },
    },
    images: { ...imageDefaults, ...defined(data.images) } as SiteImages,
    fonts: defined(data.fonts),
  };
}
