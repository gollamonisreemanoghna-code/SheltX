export type LanguageCode =
  | 'en'
  | 'te'
  | 'hi'
  | 'ta'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'bn'
  | 'or'
  | 'ar'
  | 'ur'
  | 'fr'
  | 'es'
  | 'de'
  | 'ja'
  | 'ko'
  | 'zh'
  | 'ru'
  | 'pt';

export type UserRole =
  | 'citizen'
  | 'volunteer'
  | 'ngo_lead'
  | 'shelter_admin'
  | 'hospital_admin'
  | 'employer'
  | 'food_provider'
  | 'government'
  | 'sys_admin';

export type SubscriptionPlan = 'Free' | 'Premium' | 'Family' | 'NGO' | 'Shelter' | 'Employer' | 'Government';

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  altPhone?: string;
  email?: string;
  address?: string;
  bloodGroup?: string;
  priority: 'Primary' | 'Secondary' | 'Family' | 'Doctor';
  notes?: string;
  isPrimary: boolean;
  isFavorite?: boolean;
  order?: number;
  photo?: string;
}

export interface DetailedMedicalInfo {
  bloodGroup: string;
  allergies: string;
  chronicConditions: string;
  currentMedications?: string;
  disabilities?: string;
  organDonor?: boolean;
  medicalNotes?: string;
  emergencyDoctorName?: string;
  emergencyDoctorPhone?: string;
  hospitalPreference?: string;
}

export interface OfflineRegion {
  id: string;
  name: string;
  radiusKm: number;
  centerLat: number;
  centerLng: number;
  sizeMb: number;
  downloadedAt?: string;
  savedAt?: string;
  resourceCount?: number;
  status?: 'downloading' | 'saved' | 'update_available';
}

export interface UserProfile {
  uid: string;
  name: string;
  username?: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  phone?: string;
  altPhone?: string;
  dob?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pinCode?: string;
  timezone?: string;
  medicalInfo?: DetailedMedicalInfo;
  emergencyContacts?: EmergencyContact[];
  preferredLanguage: LanguageCode;
  subscriptionPlan: SubscriptionPlan;
  createdAt: string;
  verifiedBadge?: boolean;
  homeLat?: number;
  homeLng?: number;
  liveLocationSharing?: boolean;
  twoFactorEnabled?: boolean;
  profileCompletion?: number;
  lastLogin?: string;
  onlineStatus?: 'Online' | 'Offline' | 'In Emergency';
}

export type ResourceCategory =
  | 'shelter'
  | 'hospital'
  | 'food'
  | 'job'
  | 'ngo'
  | 'volunteer'
  | 'police'
  | 'fire'
  | 'government';

export interface ResourceLocation {
  id: string;
  title: string;
  category: ResourceCategory;
  description: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  status: 'Open' | 'Crowded' | 'Full' | 'Urgent Need' | 'Available';
  capacityInfo: string;
  verified: boolean;
  distanceKm?: number;
  etaMins?: number;
  operatingHours?: string;
  rating?: number;
  image?: string;
  tags?: string[];
}

export interface JobListing {
  id: string;
  title: string;
  employerName: string;
  type: 'Daily Wage' | 'Temporary' | 'Full-Time' | 'Volunteer Work';
  wage: string;
  location: string;
  lat: number;
  lng: number;
  contactPhone: string;
  urgency: 'Immediate' | 'Regular';
  description: string;
  slotsOpen: number;
  verifiedEmployer: boolean;
}

export interface DisasterAlert {
  id: string;
  title: string;
  type?: 'Flood' | 'Cyclone' | 'Earthquake' | 'Heatwave' | 'Fire' | 'Medical Threat';
  severity?: 'Critical' | 'High' | 'Moderate' | 'Info';
  level?: 'Critical' | 'High' | 'Medium' | 'Info';
  affectedRegion?: string;
  region?: string;
  advice?: string;
  description?: string;
  timestamp?: string;
  issuedAt?: string;
  active: boolean;
}

export interface DonationRecord {
  id: string;
  donorName: string;
  amount: number;
  currency: string;
  method: string;
  cause: string;
  timestamp: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  receiptNo: string;
  tax80GEligible: boolean;
}

export interface CommunityRequest {
  id: string;
  userName: string;
  userPhone: string;
  type: 'Food Needed' | 'Shelter Needed' | 'Medical Help' | 'Job Needed' | 'Rescue Request';
  location: string;
  description: string;
  timestamp: string;
  urgency: 'Low' | 'Medium' | 'Critical';
  status: 'Pending' | 'In Progress' | 'Resolved';
}

export interface GovernmentScheme {
  id: string;
  title: string;
  ministry: string;
  benefits: string;
  eligibility: string;
  howToApply: string;
  officialLink: string;
}

export interface MedicalProfile {
  bloodGroup: string;
  allergies: string;
  medications: string;
  emergencyNotes: string;
  primaryContactName: string;
  primaryContactPhone: string;
}
