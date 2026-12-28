import { BLOGS_PART_1 } from './blogs-part1.mjs';
import { BLOGS_PART_2 } from './blogs-part2.mjs';

export const BLOG_CATEGORIES = [
  { name: 'Massage and Wellness', slug: 'massage-and-wellness' },
  { name: 'Beauty and Body Care', slug: 'beauty-and-body-care' },
  { name: 'Lifestyle and Relaxation', slug: 'lifestyle-and-relaxation' },
  { name: 'Travel and Wellness', slug: 'travel-and-wellness' },
  { name: 'Spa Booking Guides', slug: 'booking-and-customer-guides' },
  { name: 'Spa Business Insights', slug: 'spa-business-insights' }
];

export const ALL_BLOGS = [...BLOGS_PART_1, ...BLOGS_PART_2];
export const BLOGS_BY_SLUG = new Map(ALL_BLOGS.map(b => [b.slug, b]));
