/* ===== Dewan Al-Qasr — Settings Module ===== */
/* Theme Toggle (Light/Dark) + Language Toggle (EN/AR with RTL) */
/* Persists to localStorage. Prevents UI flash via inline head script. */

(function () {
  'use strict';

  /* ---------- Translation Dictionary ---------- */
  const TRANSLATIONS = {
    en: {
      // Navbar
      'nav.home': 'Home',
      'nav.venues': 'Venues',
      'nav.services': 'Services',
      'nav.gallery': 'Gallery',
      'nav.menus': 'Menus',
      'nav.reviews': 'Reviews',
      'nav.contact': 'Contact',

      // Home — Hero
      'hero.welcome': 'Welcome to',
      'hero.title': 'Dewan Al-Qasr',
      'hero.tagline': 'Where Dreams Become Celebrations',
      'hero.cta': 'Discover Our Venues',
      'hero.scroll': 'Scroll',

      // Home — About
      'about.label': 'Our Story',
      'about.title': 'Three Venues, One Unforgettable Experience',
      'about.p1': 'Dewan Al-Qasr is a premier wedding and event destination located in the beautiful village of Khiara, West Bekaa. We offer three distinct venues to suit every occasion \u2014 an elegant <strong>Indoor Hall</strong> for grand celebrations, a breathtaking <strong>Outdoor Venue</strong> under the open sky, and the exclusive <strong>Al-Suhool</strong> hall located nearby in the same village.',
      'about.p2': 'Each venue is crafted with meticulous attention to detail, combining traditional Lebanese hospitality with modern luxury. Whether you dream of an intimate gathering or a spectacular gala, Dewan Al-Qasr brings your vision to life.',
      'about.stat1': 'Unique Venues',
      'about.stat2': 'Events Hosted',
      'about.stat3': 'Guest Capacity',

      // Home — Explore
      'explore.label': 'Explore',
      'explore.title': 'What We Offer',
      'explore.subtitle': 'Discover everything Dewan Al-Qasr has to offer for your perfect celebration.',
      'explore.venues': 'Our Venues',
      'explore.venues.desc': 'Three unique spaces for every occasion',
      'explore.services': 'Our Services',
      'explore.services.desc': 'Weddings, events, fireworks & design',
      'explore.menus': 'Our Menus',
      'explore.menus.desc': 'Lebanese cuisine from Bronze to Platinum',
      'explore.gallery': 'Gallery',
      'explore.gallery.desc': 'See the magic of Dewan Al-Qasr',
      'explore.cta': 'Explore',

      // Venues Page
      'venues.label': 'Our Spaces',
      'venues.title': 'Our Venues',
      'venues.subtitle': 'Three exceptional venues for every celebration',
      'venues.outdoor.title': 'The Outdoor Venue',
      'venues.outdoor.desc': 'Celebrate under the stars in our stunning open-air space. Surrounded by the natural beauty of the Bekaa valley, this venue offers a magical atmosphere with panoramic views, perfect for warm-season weddings and evening receptions.',
      'venues.outdoor.f1': 'Open-air setting with scenic views',
      'venues.outdoor.f2': 'Professional lighting & sound system',
      'venues.outdoor.f3': 'Ideal for large-scale celebrations',
      'venues.indoor.title': 'The Indoor Hall',
      'venues.indoor.desc': 'Our grand indoor hall offers a luxurious and climate-controlled environment for year-round celebrations. With elegant chandeliers, premium sound, and a spacious dance floor, every detail is designed for an extraordinary experience.',
      'venues.indoor.f1': 'Climate-controlled grand ballroom',
      'venues.indoor.f2': 'Crystal chandeliers & premium d\u00e9cor',
      'venues.indoor.f3': 'Full audiovisual system',
      'venues.suhool.title': 'Al-Suhool Hall',
      'venues.suhool.desc': 'Located in the same village of Khiara, Al-Suhool is a separate venue that offers its own unique charm. With a distinctive ambiance and flexible space, it\u2019s perfect for weddings, engagements, and private gatherings of all sizes.',
      'venues.suhool.f1': 'Separate location in Khiara village',
      'venues.suhool.f2': 'Flexible layout for any event size',
      'venues.suhool.f3': 'Dedicated staff & catering',

      // Services Page
      'services.label': 'What We Offer',
      'services.title': 'Our Services',
      'services.subtitle': 'From intimate gatherings to grand celebrations',
      'svc.weddings': 'Weddings',
      'svc.weddings.desc': 'Lavish wedding receptions with stunning d\u00e9cor, gourmet cuisine, and a dedicated bridal suite for your special day.',
      'svc.engagements': 'Engagements',
      'svc.engagements.desc': 'Celebrate your engagement in style with elegant setups, personalized themes, and an atmosphere of joy and love.',
      'svc.corporate': 'Corporate Events',
      'svc.corporate.desc': 'Professional event spaces equipped with state-of-the-art technology for conferences, galas, and business gatherings.',
      'svc.parties': 'Private Parties',
      'svc.parties.desc': 'Host birthdays, anniversaries, and milestone celebrations in a luxurious, fully customizable private setting.',

      // Fireworks
      'fw.label': 'Light Up the Sky',
      'fw.title': 'Fireworks Shows',
      'fw.subtitle': 'Make your grand entrance or exit unforgettable with our breathtaking pyrotechnic displays.',

      // Design
      'design.label': 'Your Vision, Our Craft',
      'design.title': 'Wedding Design',
      'design.subtitle': 'Our in-house design team transforms your dream wedding into a breathtaking reality, down to the last petal.',

      // Gallery
      'gallery.label': 'Explore Our Venue',
      'gallery.title': 'Gallery',
      'gallery.subtitle': 'Step inside and discover the elegance that awaits your celebration',
      'gallery.filter.all': 'All Moments',
      'gallery.filter.indoor': 'Indoor Hall',
      'gallery.filter.outdoor': 'Outdoor Venue',
      'gallery.filter.suhool': 'Al-Suhool Hall',
      'gallery.filter.fireworks': 'Fireworks',

      // Menus
      'menus.label': 'Curated Dining',
      'menus.title': 'Our Menus',
      'menus.subtitle': 'Exquisite Lebanese cuisine crafted by master chefs. Choose the tier that suits your celebration.',
      'menus.perchair': '/ chair',

      // Reviews
      'reviews.label': 'What They Say',
      'reviews.title': 'Reviews',
      'reviews.subtitle': 'Hear from couples who celebrated their special day with us',
      'reviews.google.label': 'Our Google Rating',
      'reviews.google.based': 'Based on',
      'reviews.google.count': '97 Google Reviews',

      // Contact
      'contact.label': 'Get In Touch',
      'contact.title': 'Contact Us',
      'contact.subtitle': 'Have questions or ready to plan your event? We are here for you.',
      'contact.location': 'Our Location',
      'contact.call': 'Call Us',
      'contact.follow': 'Follow Us',
      'contact.hours': 'Working Hours',
      'contact.hours.v1': 'Open Daily',
      'contact.hours.v2': 'Until 12:00 AM',
      'contact.social.text': 'Follow us on social media',

      // Footer
      'footer.desc': 'A premier luxury wedding hall dedicated to creating unforgettable celebrations. Where elegance meets perfection.',
      'footer.links': 'Quick Links',
      'footer.venues': 'Our Venues',
      'footer.contactinfo': 'Contact Info',
      'footer.copyright': '\u00a9 2026 Dewan Al-Qasr. All rights reserved.',
      'footer.reservations': 'Reservations Required',

      // Settings
      'settings.theme': 'Theme',
      'settings.language': 'Language',
    },

    ar: {
      // Navbar
      'nav.home': '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629',
      'nav.venues': '\u0627\u0644\u0642\u0627\u0639\u0627\u062a',
      'nav.services': '\u0627\u0644\u062e\u062f\u0645\u0627\u062a',
      'nav.gallery': '\u0627\u0644\u0645\u0639\u0631\u0636',
      'nav.menus': '\u0627\u0644\u0645\u0646\u064a\u0648',
      'nav.reviews': '\u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a',
      'nav.contact': '\u0627\u062a\u0635\u0644 \u0628\u0646\u0627',

      // Home — Hero
      'hero.welcome': '\u0623\u0647\u0644\u0627\u064b \u0628\u0643\u0645 \u0641\u064a',
      'hero.title': '\u062f\u064a\u0648\u0627\u0646 \u0627\u0644\u0642\u0635\u0631',
      'hero.tagline': '\u062d\u064a\u062b \u062a\u062a\u062d\u0648\u0651\u0644 \u0627\u0644\u0623\u062d\u0644\u0627\u0645 \u0625\u0644\u0649 \u0627\u062d\u062a\u0641\u0627\u0644\u0627\u062a',
      'hero.cta': '\u0627\u0643\u062a\u0634\u0641 \u0642\u0627\u0639\u0627\u062a\u0646\u0627',
      'hero.scroll': '\u0627\u0633\u062d\u0628',

      // Home — About
      'about.label': '\u0642\u0635\u062a\u0646\u0627',
      'about.title': '\u062b\u0644\u0627\u062b \u0642\u0627\u0639\u0627\u062a\u060c \u062a\u062c\u0631\u0628\u0629 \u0644\u0627 \u062a\u064f\u0646\u0633\u0649',
      'about.p1': '\u062f\u064a\u0648\u0627\u0646 \u0627\u0644\u0642\u0635\u0631 \u0647\u0648 \u0648\u062c\u0647\u0629 \u0631\u0627\u0626\u062f\u0629 \u0644\u0644\u0623\u0639\u0631\u0627\u0633 \u0648\u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062a \u0641\u064a \u0642\u0631\u064a\u0629 \u062e\u064a\u0627\u0631\u0629 \u0627\u0644\u062c\u0645\u064a\u0644\u0629\u060c \u0627\u0644\u0628\u0642\u0627\u0639 \u0627\u0644\u063a\u0631\u0628\u064a. \u0646\u0642\u062f\u0651\u0645 \u062b\u0644\u0627\u062b \u0642\u0627\u0639\u0627\u062a \u0645\u0645\u064a\u0632\u0629 \u2014 <strong>\u0642\u0627\u0639\u0629 \u062f\u0627\u062e\u0644\u064a\u0629</strong> \u0641\u062e\u0645\u0629\u060c \u0648<strong>\u0642\u0627\u0639\u0629 \u062e\u0627\u0631\u062c\u064a\u0629</strong> \u062a\u062d\u062a \u0627\u0644\u0646\u062c\u0648\u0645\u060c \u0648\u0642\u0627\u0639\u0629 <strong>\u0627\u0644\u0633\u0647\u0648\u0644</strong> \u0627\u0644\u0645\u0645\u064a\u0632\u0629 \u0641\u064a \u0627\u0644\u0642\u0631\u064a\u0629 \u0646\u0641\u0633\u0647\u0627.',
      'about.p2': '\u0643\u0644 \u0642\u0627\u0639\u0629 \u0645\u0635\u0645\u0651\u0645\u0629 \u0628\u0639\u0646\u0627\u064a\u0629 \u0641\u0627\u0626\u0642\u0629\u060c \u062a\u062c\u0645\u0639 \u0628\u064a\u0646 \u0627\u0644\u0636\u064a\u0627\u0641\u0629 \u0627\u0644\u0644\u0628\u0646\u0627\u0646\u064a\u0629 \u0627\u0644\u0623\u0635\u064a\u0644\u0629 \u0648\u0627\u0644\u0641\u062e\u0627\u0645\u0629 \u0627\u0644\u0639\u0635\u0631\u064a\u0629.',
      'about.stat1': '\u0642\u0627\u0639\u0627\u062a \u0645\u0645\u064a\u0632\u0629',
      'about.stat2': '\u0645\u0646\u0627\u0633\u0628\u0629 \u0623\u0642\u064a\u0645\u062a',
      'about.stat3': '\u0633\u0639\u0629 \u0627\u0644\u0636\u064a\u0648\u0641',

      // Home — Explore
      'explore.label': '\u0627\u0633\u062a\u0643\u0634\u0641',
      'explore.title': '\u0645\u0627\u0630\u0627 \u0646\u0642\u062f\u0651\u0645',
      'explore.subtitle': '\u0627\u0643\u062a\u0634\u0641 \u0643\u0644 \u0645\u0627 \u064a\u0642\u062f\u0651\u0645\u0647 \u062f\u064a\u0648\u0627\u0646 \u0627\u0644\u0642\u0635\u0631 \u0644\u0627\u062d\u062a\u0641\u0627\u0644\u0643 \u0627\u0644\u0645\u062b\u0627\u0644\u064a.',
      'explore.venues': '\u0642\u0627\u0639\u0627\u062a\u0646\u0627',
      'explore.venues.desc': '\u062b\u0644\u0627\u062b \u0642\u0627\u0639\u0627\u062a \u0645\u0645\u064a\u0632\u0629 \u0644\u0643\u0644 \u0645\u0646\u0627\u0633\u0628\u0629',
      'explore.services': '\u062e\u062f\u0645\u0627\u062a\u0646\u0627',
      'explore.services.desc': '\u0623\u0639\u0631\u0627\u0633\u060c \u0645\u0646\u0627\u0633\u0628\u0627\u062a\u060c \u0623\u0644\u0639\u0627\u0628 \u0646\u0627\u0631\u064a\u0629 \u0648\u062a\u0635\u0645\u064a\u0645',
      'explore.menus': '\u0645\u0646\u064a\u0648\u0647\u0627\u062a\u0646\u0627',
      'explore.menus.desc': '\u0645\u0637\u0628\u062e \u0644\u0628\u0646\u0627\u0646\u064a \u0645\u0646 \u0627\u0644\u0628\u0631\u0648\u0646\u0632 \u0625\u0644\u0649 \u0627\u0644\u0628\u0644\u0627\u062a\u064a\u0646',
      'explore.gallery': '\u0627\u0644\u0645\u0639\u0631\u0636',
      'explore.gallery.desc': '\u0634\u0627\u0647\u062f \u0633\u062d\u0631 \u062f\u064a\u0648\u0627\u0646 \u0627\u0644\u0642\u0635\u0631',
      'explore.cta': '\u0627\u0633\u062a\u0643\u0634\u0641',

      // Venues Page
      'venues.label': '\u0642\u0627\u0639\u0627\u062a\u0646\u0627',
      'venues.title': '\u0642\u0627\u0639\u0627\u062a\u0646\u0627',
      'venues.subtitle': '\u062b\u0644\u0627\u062b \u0642\u0627\u0639\u0627\u062a \u0627\u0633\u062a\u062b\u0646\u0627\u0626\u064a\u0629 \u0644\u0643\u0644 \u0627\u062d\u062a\u0641\u0627\u0644',
      'venues.outdoor.title': '\u0627\u0644\u0642\u0627\u0639\u0629 \u0627\u0644\u062e\u0627\u0631\u062c\u064a\u0629',
      'venues.outdoor.desc': '\u0627\u062d\u062a\u0641\u0644 \u062a\u062d\u062a \u0627\u0644\u0646\u062c\u0648\u0645 \u0641\u064a \u0642\u0627\u0639\u062a\u0646\u0627 \u0627\u0644\u0645\u0641\u062a\u0648\u062d\u0629 \u0627\u0644\u0645\u0630\u0647\u0644\u0629. \u0645\u062d\u0627\u0637\u0629 \u0628\u062c\u0645\u0627\u0644 \u0648\u0627\u062f\u064a \u0627\u0644\u0628\u0642\u0627\u0639 \u0627\u0644\u0637\u0628\u064a\u0639\u064a\u060c \u0645\u062b\u0627\u0644\u064a\u0629 \u0644\u0644\u0623\u0639\u0631\u0627\u0633 \u0627\u0644\u0635\u064a\u0641\u064a\u0629 \u0648\u062d\u0641\u0644\u0627\u062a \u0627\u0644\u0627\u0633\u062a\u0642\u0628\u0627\u0644 \u0627\u0644\u0645\u0633\u0627\u0626\u064a\u0629.',
      'venues.outdoor.f1': '\u0645\u0633\u0627\u062d\u0629 \u0645\u0641\u062a\u0648\u062d\u0629 \u0628\u0625\u0637\u0644\u0627\u0644\u0629 \u0628\u0627\u0646\u0648\u0631\u0627\u0645\u064a\u0629',
      'venues.outdoor.f2': '\u0625\u0636\u0627\u0621\u0629 \u0648\u0646\u0638\u0627\u0645 \u0635\u0648\u062a \u0627\u062d\u062a\u0631\u0627\u0641\u064a',
      'venues.outdoor.f3': '\u0645\u062b\u0627\u0644\u064a\u0629 \u0644\u0644\u0627\u062d\u062a\u0641\u0627\u0644\u0627\u062a \u0627\u0644\u0643\u0628\u064a\u0631\u0629',
      'venues.indoor.title': '\u0627\u0644\u0642\u0627\u0639\u0629 \u0627\u0644\u062f\u0627\u062e\u0644\u064a\u0629',
      'venues.indoor.desc': '\u0642\u0627\u0639\u062a\u0646\u0627 \u0627\u0644\u062f\u0627\u062e\u0644\u064a\u0629 \u0627\u0644\u0641\u062e\u0645\u0629 \u062a\u0648\u0641\u0631 \u0628\u064a\u0626\u0629 \u0641\u0627\u062e\u0631\u0629 \u0648\u0645\u0643\u064a\u0651\u0641\u0629 \u0644\u0644\u0627\u062d\u062a\u0641\u0627\u0644\u0627\u062a \u0639\u0644\u0649 \u0645\u062f\u0627\u0631 \u0627\u0644\u0639\u0627\u0645.',
      'venues.indoor.f1': '\u0642\u0627\u0639\u0629 \u0645\u0643\u064a\u0651\u0641\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u0644',
      'venues.indoor.f2': '\u062b\u0631\u064a\u0627\u062a \u0643\u0631\u064a\u0633\u062a\u0627\u0644 \u0648\u062f\u064a\u0643\u0648\u0631 \u0641\u0627\u062e\u0631',
      'venues.indoor.f3': '\u0646\u0638\u0627\u0645 \u0633\u0645\u0639\u064a \u0628\u0635\u0631\u064a \u0645\u062a\u0643\u0627\u0645\u0644',
      'venues.suhool.title': '\u0642\u0627\u0639\u0629 \u0627\u0644\u0633\u0647\u0648\u0644',
      'venues.suhool.desc': '\u062a\u0642\u0639 \u0641\u064a \u0642\u0631\u064a\u0629 \u062e\u064a\u0627\u0631\u0629 \u0646\u0641\u0633\u0647\u0627\u060c \u0627\u0644\u0633\u0647\u0648\u0644 \u0642\u0627\u0639\u0629 \u0645\u0646\u0641\u0635\u0644\u0629 \u0628\u0633\u062d\u0631\u0647\u0627 \u0627\u0644\u062e\u0627\u0635. \u0645\u062b\u0627\u0644\u064a\u0629 \u0644\u0644\u0623\u0639\u0631\u0627\u0633 \u0648\u0627\u0644\u062e\u0637\u0648\u0628\u0627\u062a \u0648\u0627\u0644\u062d\u0641\u0644\u0627\u062a \u0627\u0644\u062e\u0627\u0635\u0629.',
      'venues.suhool.f1': '\u0645\u0648\u0642\u0639 \u0645\u0646\u0641\u0635\u0644 \u0641\u064a \u0642\u0631\u064a\u0629 \u062e\u064a\u0627\u0631\u0629',
      'venues.suhool.f2': '\u062a\u0635\u0645\u064a\u0645 \u0645\u0631\u0646 \u0644\u0623\u064a \u062d\u062c\u0645 \u0645\u0646\u0627\u0633\u0628\u0629',
      'venues.suhool.f3': '\u0641\u0631\u064a\u0642 \u0639\u0645\u0644 \u0648\u062a\u0642\u062f\u064a\u0645 \u0637\u0639\u0627\u0645 \u062e\u0627\u0635',

      // Services
      'services.label': '\u0645\u0627\u0630\u0627 \u0646\u0642\u062f\u0651\u0645',
      'services.title': '\u062e\u062f\u0645\u0627\u062a\u0646\u0627',
      'services.subtitle': '\u0645\u0646 \u0627\u0644\u0644\u0642\u0627\u0621\u0627\u062a \u0627\u0644\u062d\u0645\u064a\u0645\u0629 \u0625\u0644\u0649 \u0627\u0644\u0627\u062d\u062a\u0641\u0627\u0644\u0627\u062a \u0627\u0644\u0643\u0628\u0631\u0649',
      'svc.weddings': '\u0623\u0639\u0631\u0627\u0633',
      'svc.weddings.desc': '\u062d\u0641\u0644\u0627\u062a \u0632\u0641\u0627\u0641 \u0641\u0627\u062e\u0631\u0629 \u0645\u0639 \u062f\u064a\u0643\u0648\u0631 \u0631\u0627\u0626\u0639 \u0648\u0645\u0637\u0628\u062e \u0645\u0645\u064a\u0632 \u0648\u062c\u0646\u0627\u062d \u062e\u0627\u0635 \u0644\u0644\u0639\u0631\u0648\u0633.',
      'svc.engagements': '\u062e\u0637\u0648\u0628\u0627\u062a',
      'svc.engagements.desc': '\u0627\u062d\u062a\u0641\u0644 \u0628\u062e\u0637\u0648\u0628\u062a\u0643 \u0628\u0623\u0633\u0644\u0648\u0628 \u0631\u0627\u0642\u064d \u0645\u0639 \u062a\u0635\u0627\u0645\u064a\u0645 \u0623\u0646\u064a\u0642\u0629 \u0648\u0623\u062c\u0648\u0627\u0621 \u0645\u0644\u064a\u0626\u0629 \u0628\u0627\u0644\u0641\u0631\u062d.',
      'svc.corporate': '\u0641\u0639\u0627\u0644\u064a\u0627\u062a \u0627\u0644\u0634\u0631\u0643\u0627\u062a',
      'svc.corporate.desc': '\u0642\u0627\u0639\u0627\u062a \u0645\u062c\u0647\u0651\u0632\u0629 \u0628\u0623\u062d\u062f\u062b \u0627\u0644\u062a\u0642\u0646\u064a\u0627\u062a \u0644\u0644\u0645\u0624\u062a\u0645\u0631\u0627\u062a \u0648\u0627\u0644\u062d\u0641\u0644\u0627\u062a \u0627\u0644\u0631\u0633\u0645\u064a\u0629.',
      'svc.parties': '\u062d\u0641\u0644\u0627\u062a \u062e\u0627\u0635\u0629',
      'svc.parties.desc': '\u0627\u0633\u062a\u0636\u0641 \u0623\u0639\u064a\u0627\u062f \u0627\u0644\u0645\u064a\u0644\u0627\u062f \u0648\u0627\u0644\u0630\u0643\u0631\u0649 \u0627\u0644\u0633\u0646\u0648\u064a\u0629 \u0641\u064a \u0623\u062c\u0648\u0627\u0621 \u0641\u0627\u062e\u0631\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062a\u062e\u0635\u064a\u0635.',

      // Fireworks
      'fw.label': '\u0623\u0636\u0626 \u0627\u0644\u0633\u0645\u0627\u0621',
      'fw.title': '\u0639\u0631\u0648\u0636 \u0627\u0644\u0623\u0644\u0639\u0627\u0628 \u0627\u0644\u0646\u0627\u0631\u064a\u0629',
      'fw.subtitle': '\u0627\u062c\u0639\u0644 \u062f\u062e\u0648\u0644\u0643 \u0623\u0648 \u062e\u0631\u0648\u062c\u0643 \u0644\u0627 \u064a\u064f\u0646\u0633\u0649 \u0645\u0639 \u0639\u0631\u0648\u0636\u0646\u0627 \u0627\u0644\u0646\u0627\u0631\u064a\u0629 \u0627\u0644\u0645\u0630\u0647\u0644\u0629.',

      // Design
      'design.label': '\u0631\u0624\u064a\u062a\u0643\u060c \u0625\u0628\u062f\u0627\u0639\u0646\u0627',
      'design.title': '\u062a\u0635\u0645\u064a\u0645 \u0627\u0644\u0623\u0639\u0631\u0627\u0633',
      'design.subtitle': '\u0641\u0631\u064a\u0642\u0646\u0627 \u064a\u062d\u0648\u0651\u0644 \u062d\u0644\u0645 \u0632\u0641\u0627\u0641\u0643 \u0625\u0644\u0649 \u062d\u0642\u064a\u0642\u0629 \u0645\u0630\u0647\u0644\u0629\u060c \u062d\u062a\u0649 \u0622\u062e\u0631 \u062a\u0641\u0635\u064a\u0644.',

      // Gallery
      'gallery.label': '\u0627\u0633\u062a\u0643\u0634\u0641 \u0642\u0627\u0639\u0627\u062a\u0646\u0627',
      'gallery.title': '\u0627\u0644\u0645\u0639\u0631\u0636',
      'gallery.subtitle': '\u0627\u062f\u062e\u0644 \u0648\u0627\u0643\u062a\u0634\u0641 \u0627\u0644\u0623\u0646\u0627\u0642\u0629 \u0627\u0644\u062a\u064a \u062a\u0646\u062a\u0638\u0631 \u0627\u062d\u062a\u0641\u0627\u0644\u0643',
      'gallery.filter.all': '\u062c\u0645\u064a\u0639 \u0627\u0644\u0635\u0648\u0631',
      'gallery.filter.indoor': '\u0627\u0644\u0642\u0627\u0639\u0629 \u0627\u0644\u062f\u0627\u062e\u0644\u064a\u0629',
      'gallery.filter.outdoor': '\u0627\u0644\u0642\u0627\u0639\u0629 \u0627\u0644\u062e\u0627\u0631\u062c\u064a\u0629',
      'gallery.filter.suhool': '\u0642\u0627\u0639\u0629 \u0627\u0644\u0633\u0647\u0648\u0644',
      'gallery.filter.fireworks': '\u0627\u0644\u0623\u0644\u0639\u0627\u0628 \u0627\u0644\u0646\u0627\u0631\u064a\u0629',

      // Menus
      'menus.label': '\u0645\u0637\u0628\u062e \u0645\u0645\u064a\u0632',
      'menus.title': '\u0645\u0646\u064a\u0648\u0647\u0627\u062a\u0646\u0627',
      'menus.subtitle': '\u0645\u0637\u0628\u062e \u0644\u0628\u0646\u0627\u0646\u064a \u0641\u0627\u062e\u0631 \u0645\u0646 \u0623\u064a\u062f\u064a \u0623\u0645\u0647\u0631 \u0627\u0644\u0637\u0647\u0627\u0629. \u0627\u062e\u062a\u0631 \u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u0627\u0644\u0645\u0646\u0627\u0633\u0628 \u0644\u0627\u062d\u062a\u0641\u0627\u0644\u0643.',
      'menus.perchair': '/ \u0643\u0631\u0633\u064a',

      // Reviews
      'reviews.label': '\u0645\u0627\u0630\u0627 \u064a\u0642\u0648\u0644\u0648\u0646',
      'reviews.title': '\u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a',
      'reviews.subtitle': '\u0627\u0633\u0645\u0639 \u0645\u0646 \u0627\u0644\u0623\u0632\u0648\u0627\u062c \u0627\u0644\u0630\u064a\u0646 \u0627\u062d\u062a\u0641\u0644\u0648\u0627 \u0628\u064a\u0648\u0645\u0647\u0645 \u0627\u0644\u0645\u0645\u064a\u0632 \u0645\u0639\u0646\u0627',
      'reviews.google.label': '\u062a\u0642\u064a\u064a\u0645\u0646\u0627 \u0639\u0644\u0649 \u063a\u0648\u063a\u0644',
      'reviews.google.based': '\u0628\u0646\u0627\u0621\u064b \u0639\u0644\u0649',
      'reviews.google.count': '97 \u062a\u0642\u064a\u064a\u0645 \u0639\u0644\u0649 \u063a\u0648\u063a\u0644',

      // Contact
      'contact.label': '\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627',
      'contact.title': '\u0627\u062a\u0635\u0644 \u0628\u0646\u0627',
      'contact.subtitle': '\u0644\u062f\u064a\u0643 \u0623\u0633\u0626\u0644\u0629 \u0623\u0648 \u062c\u0627\u0647\u0632 \u0644\u0644\u062a\u062e\u0637\u064a\u0637\u061f \u0646\u062d\u0646 \u0647\u0646\u0627 \u0645\u0646 \u0623\u062c\u0644\u0643.',
      'contact.location': '\u0645\u0648\u0642\u0639\u0646\u0627',
      'contact.call': '\u0627\u062a\u0635\u0644 \u0628\u0646\u0627',
      'contact.follow': '\u062a\u0627\u0628\u0639\u0646\u0627',
      'contact.hours': '\u0633\u0627\u0639\u0627\u062a \u0627\u0644\u0639\u0645\u0644',
      'contact.hours.v1': '\u0645\u0641\u062a\u0648\u062d \u064a\u0648\u0645\u064a\u0627\u064b',
      'contact.hours.v2': '\u062d\u062a\u0649 12:00 \u0645\u0633\u0627\u0621\u064b',
      'contact.social.text': '\u062a\u0627\u0628\u0639\u0646\u0627 \u0639\u0644\u0649 \u0648\u0633\u0627\u0626\u0644 \u0627\u0644\u062a\u0648\u0627\u0635\u0644',

      // Footer
      'footer.desc': '\u0642\u0627\u0639\u0629 \u0623\u0639\u0631\u0627\u0633 \u0641\u0627\u062e\u0631\u0629 \u0645\u0643\u0631\u0651\u0633\u0629 \u0644\u0635\u0646\u0639 \u0627\u062d\u062a\u0641\u0627\u0644\u0627\u062a \u0644\u0627 \u062a\u064f\u0646\u0633\u0649. \u062d\u064a\u062b \u062a\u0644\u062a\u0642\u064a \u0627\u0644\u0623\u0646\u0627\u0642\u0629 \u0628\u0627\u0644\u0643\u0645\u0627\u0644.',
      'footer.links': '\u0631\u0648\u0627\u0628\u0637 \u0633\u0631\u064a\u0639\u0629',
      'footer.venues': '\u0642\u0627\u0639\u0627\u062a\u0646\u0627',
      'footer.contactinfo': '\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0627\u0644\u062a\u0648\u0627\u0635\u0644',
      'footer.copyright': '\u00a9 2026 \u062f\u064a\u0648\u0627\u0646 \u0627\u0644\u0642\u0635\u0631. \u062c\u0645\u064a\u0639 \u0627\u0644\u062d\u0642\u0648\u0642 \u0645\u062d\u0641\u0648\u0638\u0629.',
      'footer.reservations': '\u0627\u0644\u062d\u062c\u0632 \u0645\u0637\u0644\u0648\u0628',

      // Settings
      'settings.theme': '\u0627\u0644\u0645\u0638\u0647\u0631',
      'settings.language': '\u0627\u0644\u0644\u063a\u0629',
    }
  };

  /* ---------- State ---------- */
  const STORAGE_KEY_THEME = 'dewan_theme';
  const STORAGE_KEY_LANG = 'dewan_lang';

  function getTheme() {
    return localStorage.getItem(STORAGE_KEY_THEME) || 'dark';
  }
  function getLang() {
    return localStorage.getItem(STORAGE_KEY_LANG) || 'en';
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);
    // Update toggle icon
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
  }

  function toggleTheme() {
    const current = getTheme();
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  /* ---------- Language ---------- */
  function applyLanguage(lang) {
    const html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem(STORAGE_KEY_LANG, lang);

    // Translate all [data-i18n] elements
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = dict[key];
        } else {
          el.innerHTML = dict[key];
        }
      }
    });

    // Update toggle button text
    const langBtn = document.getElementById('langToggleText');
    if (langBtn) {
      langBtn.textContent = lang === 'ar' ? 'EN' : 'عربي';
    }
  }

  function toggleLanguage() {
    const current = getLang();
    applyLanguage(current === 'en' ? 'ar' : 'en');
  }

  /* ---------- Init ---------- */
  function init() {
    // Apply saved preferences
    applyTheme(getTheme());
    applyLanguage(getLang());

    // Theme toggle button
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    // Language toggle button
    const langBtn = document.getElementById('langToggle');
    if (langBtn) langBtn.addEventListener('click', toggleLanguage);
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose for external use
  window.DewanSettings = { toggleTheme, toggleLanguage, applyTheme, applyLanguage };

})();
