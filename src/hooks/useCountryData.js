










import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';
import { getCountryDefaultCurrency } from '../context/CurrencyContext';


import { thailandData }  from '../data/thailand';
import { malaysiaData }  from '../data/malaysia';

const STATIC_FALLBACKS = {
  thailand: thailandData,
  malaysia: malaysiaData,
};

function normaliseCountry(raw) {
  const countryCurrency = raw.currency || getCountryDefaultCurrency(raw.name || raw.slug);
  
  return {
    id:          raw.id,
    name:        raw.name,
    slug:        raw.slug,
    flag:        raw.flag        || '🌍',
    currency:    countryCurrency,
    heroImage:   raw.hero_image  || raw.heroImage || '',
    heroTitle:   raw.hero_title  || raw.heroTitle || raw.name,
    tagline:     raw.tagline     || '',
    description: raw.description || '',
    dayTours:    normaliseTours(raw.day_tours    || raw.dayTours    || [], countryCurrency),
    destinations:normaliseDests(raw.destinations || []),
    hotels:      normaliseHotels(raw.hotels      || [], countryCurrency),
    tourPackages:normalisePkgs(raw.tour_packages || raw.tourPackages|| [], countryCurrency),
    transfers:   normaliseTrfs(raw.transfers     || [], countryCurrency),
  };
}

export function normaliseTour(t, countryCurrency = 'USD') {
  return {
    id:          t.slug || t.id,
    title:       t.title,
    location:    t.location || '',
    image:       t.image || '',
    badge:       t.badge || '',
    duration:    t.duration || '',
    description: t.description || '',
    features:    Array.isArray(t.features) ? t.features : [],
    inclusions:  Array.isArray(t.inclusions) && t.inclusions.length ? t.inclusions : undefined,
    exclusions:  Array.isArray(t.exclusions) && t.exclusions.length ? t.exclusions : undefined,
    itinerary:   Array.isArray(t.itinerary)  && t.itinerary.length  ? t.itinerary  : undefined,
    addons:      Array.isArray(t.addons)     && t.addons.length     ? t.addons     : undefined,
    rating:      t.rating || 0,
    reviews:     t.reviews_count ?? t.reviews ?? 0,
    price:       t.price != null && t.price !== '' ? t.price : '',
    currency:    t.currency || countryCurrency,
    childPrice:  t.child_price != null ? Number(t.child_price) : undefined,
    is_active:   t.is_active !== false,
    is_featured: !!t.is_featured,
  };
}

function normaliseTours(arr, countryCurrency = 'USD') {
  return arr.map(t => normaliseTour(t, countryCurrency));
}

function normaliseDests(arr) {
  return arr.map(d => ({
    id:          d.slug || d.id,
    name:        d.name,
    image:       d.image || '',
    badge:       d.badge || '',
    rating:      d.rating || 0,
    locations:   d.locations || '',
    description: d.description || '',
    highlights:  Array.isArray(d.highlights) ? d.highlights : [],
  }));
}

function normaliseHotels(arr, countryCurrency = 'USD') {
  return arr.map(h => ({
    id:          h.slug || h.id,
    title:       h.title,
    location:    h.location || '',
    image:       h.image || '',
    category:    h.category || 'upscale',
    stars:       String(h.stars || '4'),
    destination: h.destination || '',
    badge:       h.badge || '',
    rating:      h.rating || 0,
    reviews:     h.reviews_count ? `${h.reviews_count}+ reviews` : (h.reviews || ''),
    price:       h.price != null && h.price !== '' ? h.price : '',
    currency:    h.currency || countryCurrency,
    amenities:   Array.isArray(h.amenities) ? h.amenities : [],
  }));
}

export function normalisePkg(p, countryCurrency = 'USD') {
  return {
    id:          p.slug || p.id,
    title:       p.title,
    subtitle:    p.subtitle || '',
    description: p.description || '',
    image:       p.image || '',
    badge:       p.badge || '',
    duration:    p.duration || '',
    price:       p.price != null && p.price !== '' ? p.price : '',
    currency:    p.currency || countryCurrency,
    childPrice:  p.child_price != null ? Number(p.child_price) : undefined,
    includes:    Array.isArray(p.includes) ? p.includes : [],
    highlights:  Array.isArray(p.highlights) ? p.highlights : [],
    inclusions:  Array.isArray(p.inclusions) && p.inclusions.length ? p.inclusions : undefined,
    exclusions:  Array.isArray(p.exclusions) && p.exclusions.length ? p.exclusions : undefined,
    itinerary:   Array.isArray(p.itinerary)  && p.itinerary.length  ? p.itinerary  : undefined,
    terms:       p.terms || '',
  };
}

function normalisePkgs(arr, countryCurrency = 'USD') {
  return arr.map(p => normalisePkg(p, countryCurrency));
}

export function normaliseTrf(t, countryCurrency = 'USD') {
  return {
    id:             t.slug || t.id,
    title:          t.title,
    from:           t.from_location || t.from || '',
    to:             t.to_location   || t.to   || '',
    duration:       t.duration || '',
    price:          t.price != null && t.price !== '' ? t.price : '',
    currency:       t.currency || countryCurrency,
    childPrice:     t.child_price != null ? Number(t.child_price) : undefined,
    image:          t.image || '',
    vehicles:       Array.isArray(t.vehicles) ? t.vehicles : [],
    vehicleOptions: Array.isArray(t.vehicle_options) && t.vehicle_options.length ? t.vehicle_options : undefined,
    features:       Array.isArray(t.features) && t.features.length ? t.features : undefined,
    pickupPoints:   Array.isArray(t.pickup_points) && t.pickup_points.length ? t.pickup_points : undefined,
    description:    t.description || '',
  };
}

function normaliseTrfs(arr, countryCurrency = 'USD') {
  return arr.map(t => normaliseTrf(t, countryCurrency));
}

export function useFreshDetailItem(endpoint, slug, fallbackItem, normaliser) {
  const [liveState, setLiveState] = useState(null);

  useEffect(() => {
    if (!endpoint || !slug) return;
    let cancelled = false;

    async function fetchLatest() {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        const item = Array.isArray(json) ? json[0] : json;
        if (item && !cancelled) {
          setLiveState({ slug, item: normaliser ? normaliser(item) : item });
        }
      } catch {
        
      }
    }

    fetchLatest();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchLatest();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [endpoint, slug, normaliser]);

  const liveItem = liveState?.slug === slug ? liveState.item : null;
  return liveItem || fallbackItem;
}

export default function useCountryData(slug) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    async function load(silent = false) {
      if (!silent) {
        setLoading(true);
        setError('');
      }
      try {
        const fetchOpts = { cache: 'no-store' };
        
        const res = await fetch(`${API_BASE_URL}/api/countries/${slug}`, fetchOpts);
        if (!res.ok) throw new Error(`API ${res.status}`);
        const raw = await res.json();

        
        const [tours, dests, hotels, pkgs, trfs] = await Promise.all([
          fetch(`${API_BASE_URL}/api/countries/${slug}/day-tours`, fetchOpts).then(r => r.json()).catch(() => []),
          fetch(`${API_BASE_URL}/api/countries/${slug}/destinations`, fetchOpts).then(r => r.json()).catch(() => []),
          fetch(`${API_BASE_URL}/api/countries/${slug}/hotels`, fetchOpts).then(r => r.json()).catch(() => []),
          fetch(`${API_BASE_URL}/api/countries/${slug}/tour-packages`, fetchOpts).then(r => r.json()).catch(() => []),
          fetch(`${API_BASE_URL}/api/countries/${slug}/transfers`, fetchOpts).then(r => r.json()).catch(() => []),
        ]);

        if (!cancelled) {
          setData(normaliseCountry({
            ...raw,
            day_tours:    Array.isArray(tours) ? tours : (tours.data ?? []),
            destinations: Array.isArray(dests) ? dests : (dests.data ?? []),
            hotels:       Array.isArray(hotels) ? hotels : (hotels.data ?? []),
            tour_packages:Array.isArray(pkgs) ? pkgs : (pkgs.data ?? []),
            transfers:    Array.isArray(trfs) ? trfs : (trfs.data ?? []),
          }));
        }
      } catch {
        
        if (!silent) {
          const fallback = STATIC_FALLBACKS[slug];
          if (fallback && !cancelled) {
            setData(fallback);
            setError(''); 
          } else if (!cancelled) {
            setError(`Could not load data for "${slug}".`);
          }
        }
      } finally {
        if (!silent && !cancelled) setLoading(false);
      }
    }

    load(false);

    
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        load(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [slug]);

  return { data, loading, error };
}
