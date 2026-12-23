import {
  AlertTriangle, Atom, Award, BookOpen, Bookmark, BrainCircuit, Briefcase, Calculator,
  Calendar, CheckCircle, Clock, Compass, Cpu, Dna, Dumbbell, Eye, FlaskConical, Gavel, Globe,
  GraduationCap, Heart, HeartHandshake, HeartPulse, Landmark, Languages, Laptop, Layers,
  Leaf, Library, MapPin, Microscope, Milestone, Monitor, Scale, Users, Shield, ShieldAlert,
  Sparkles, Sprout, Target, TrendingUp, Trophy,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";

/**
 * Curated icon registry for admin-selectable icons. Importing the whole
 * lucide-react namespace pulls ~1,500 components into the bundle, so pages
 * resolve names through this map instead.
 */
export const ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  AlertTriangle, Atom, Award, BookOpen, Bookmark, BrainCircuit, Briefcase, Calculator,
  Calendar, CheckCircle, Clock, Compass, Cpu, Dna, Dumbbell, Eye, FlaskConical, Gavel, Globe,
  GraduationCap, Heart, HeartHandshake, HeartPulse, Landmark, Languages, Laptop, Layers,
  Leaf, Library, MapPin, Microscope, Milestone, Monitor, Scale, Users, Shield, ShieldAlert,
  Sparkles, Sprout, Target, TrendingUp, Trophy,
};

export const ICON_NAMES = Object.keys(ICONS);

export function getIcon(name?: string | null) {
  return (name && ICONS[name]) || GraduationCap;
}
