import { UserRole } from '../types';

export interface SOSResponder {
  id: string;
  name: string;
  role: 'Volunteer' | 'Ambulance Driver' | 'NGO Team' | 'NDRF Rescuer' | 'Police';
  phone: string;
  etaMins: number;
  status: 'Assigned' | 'Accepted' | 'En Route' | 'On Scene' | 'Completed';
  lat: number;
  lng: number;
}

export interface SOSIncident {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  userPhoto?: string;
  category: 'Medical' | 'Flood' | 'Fire' | 'Rescue' | 'Food & Water' | 'Shelter' | 'Earthquake' | 'Cyclone';
  priority: 'Critical' | 'High' | 'Medium' | 'Resolved';
  status: 'Active' | 'Pending' | 'Responder Assigned' | 'En Route' | 'Resolved';
  lat: number;
  lng: number;
  locationName: string;
  city: string;
  timestamp: string;
  batteryLevel?: number;
  networkStatus?: 'Online' | 'Offline';
  deviceModel?: string;
  accuracyMeters?: number;
  speedKmh?: number;
  headingDeg?: number;
  assignedResponders: SOSResponder[];
  assignedShelter?: { id: string; name: string; address: string; phone: string };
  assignedAmbulance?: { vehicleNo: string; driverName: string; phone: string };
  medicalInfo?: { bloodGroup: string; allergies: string; chronicConditions: string };
  emergencyContactsNotified?: Array<{ name: string; relationship: string; phone: string; ackStatus: 'Acknowledged' | 'Notified' | 'Pending' }>;
  offlineQueued?: boolean;
  photos?: string[];
  notes?: string;
}

export const INITIAL_SOS_INCIDENTS: SOSIncident[] = [
  {
    id: 'SOS-HYD-901',
    userId: 'u-101',
    userName: 'Ramesh Verma',
    userPhone: '+91 98480 12345',
    category: 'Flood',
    priority: 'Critical',
    status: 'Active',
    lat: 17.385,
    lng: 78.4744,
    locationName: 'Gachibowli Flyover, Hyderabad',
    city: 'Hyderabad',
    timestamp: '2026-07-26T09:25:00Z',
    batteryLevel: 28,
    networkStatus: 'Online',
    deviceModel: 'Samsung Galaxy S24',
    accuracyMeters: 4.5,
    speedKmh: 0,
    headingDeg: 180,
    assignedResponders: [
      {
        id: 'resp-01',
        name: 'Suresh Kumar (NDRF Force)',
        role: 'NDRF Rescuer',
        phone: '+91 90001 11222',
        etaMins: 3,
        status: 'En Route',
        lat: 17.388,
        lng: 78.478,
      },
    ],
    assignedShelter: {
      id: 'sh-01',
      name: 'Gachibowli Indoor Stadium Flood Relief Shelter',
      address: 'Near ORR Junction, Gachibowli',
      phone: '040-23001122',
    },
    medicalInfo: { bloodGroup: 'O+', allergies: 'Penicillin', chronicConditions: 'Diabetic' },
    emergencyContactsNotified: [
      { name: 'Sunita Verma', relationship: 'Spouse', phone: '+91 98480 99887', ackStatus: 'Acknowledged' },
      { name: 'Dr. Srinivas', relationship: 'Doctor', phone: '+91 98490 11223', ackStatus: 'Notified' },
    ],
  },
  {
    id: 'SOS-VJA-802',
    userId: 'u-102',
    userName: 'Priya Sundaram',
    userPhone: '+91 97001 22334',
    category: 'Medical',
    priority: 'Critical',
    status: 'Responder Assigned',
    lat: 16.5062,
    lng: 80.648,
    locationName: 'Benz Circle Krishna River Bank, Vijayawada',
    city: 'Vijayawada',
    timestamp: '2026-07-26T09:18:00Z',
    batteryLevel: 42,
    networkStatus: 'Online',
    deviceModel: 'iPhone 15 Pro',
    accuracyMeters: 3.2,
    assignedResponders: [
      {
        id: 'resp-02',
        name: '108 Emergency Ambulance Unit 04',
        role: 'Ambulance Driver',
        phone: '108',
        etaMins: 5,
        status: 'En Route',
        lat: 16.51,
        lng: 80.652,
      },
    ],
    assignedAmbulance: { vehicleNo: 'AP 16 TH 1084', driverName: 'K. Venkatesh', phone: '+91 94400 10804' },
    medicalInfo: { bloodGroup: 'B+', allergies: 'Sulfa Drugs', chronicConditions: 'Asthma' },
    emergencyContactsNotified: [
      { name: 'Rajesh Sundaram', relationship: 'Brother', phone: '+91 97001 88990', ackStatus: 'Acknowledged' },
    ],
  },
  {
    id: 'SOS-BLR-703',
    userId: 'u-103',
    userName: 'Anand Kulkarni',
    userPhone: '+91 99000 44556',
    category: 'Fire',
    priority: 'High',
    status: 'Pending',
    lat: 12.9716,
    lng: 77.5946,
    locationName: 'Silk Board Junction, Bengaluru',
    city: 'Bengaluru',
    timestamp: '2026-07-26T09:10:00Z',
    batteryLevel: 65,
    networkStatus: 'Online',
    deviceModel: 'OnePlus 12',
    accuracyMeters: 8.0,
    assignedResponders: [],
    medicalInfo: { bloodGroup: 'AB+', allergies: 'None', chronicConditions: 'None' },
  },
  {
    id: 'SOS-MAA-604',
    userId: 'u-104',
    userName: 'Lakshmi Narayanan',
    userPhone: '+91 98400 55667',
    category: 'Cyclone',
    priority: 'Medium',
    status: 'Active',
    lat: 13.0827,
    lng: 80.2707,
    locationName: 'Marina Beach Coastal Zone, Chennai',
    city: 'Chennai',
    timestamp: '2026-07-26T08:45:00Z',
    batteryLevel: 80,
    networkStatus: 'Online',
    deviceModel: 'Pixel 8',
    assignedResponders: [
      {
        id: 'resp-03',
        name: 'Red Cross Relief Brigade',
        role: 'NGO Team',
        phone: '+91 98400 11111',
        etaMins: 12,
        status: 'Assigned',
        lat: 13.085,
        lng: 80.275,
      },
    ],
  },
  {
    id: 'SOS-HYD-505',
    userId: 'u-105',
    userName: 'Sanjay Reddy',
    userPhone: '+91 98490 66778',
    category: 'Rescue',
    priority: 'Resolved',
    status: 'Resolved',
    lat: 17.4399,
    lng: 78.4983,
    locationName: 'Secunderabad Railway Station Area',
    city: 'Hyderabad',
    timestamp: '2026-07-26T07:15:00Z',
    batteryLevel: 95,
    networkStatus: 'Online',
    deviceModel: 'Samsung A54',
    assignedResponders: [
      {
        id: 'resp-04',
        name: 'Telangana State Rescue Unit',
        role: 'Police',
        phone: '112',
        etaMins: 0,
        status: 'Completed',
        lat: 17.4399,
        lng: 78.4983,
      },
    ],
  },
];

export const KPI_METRICS_SUMMARY = {
  totalSOS: 148,
  activeSOS: 12,
  resolvedSOS: 128,
  pendingSOS: 8,
  avgResponseTimeMin: 4.2,
  nearbyVolunteers: 340,
  nearbyShelters: 42,
  ambulancesAvailable: 28,
  hospitalsAvailable: 19,
  shelterCapacityPercent: 74,
  medicalRequestsToday: 38,
  foodRequestsToday: 65,
  employmentRequestsToday: 24,
};

export const DISASTER_TRENDS_WEEKLY = [
  { day: 'Mon', flood: 12, fire: 3, medical: 22, cyclone: 5, earthquake: 1 },
  { day: 'Tue', flood: 18, fire: 2, medical: 25, cyclone: 8, earthquake: 0 },
  { day: 'Wed', flood: 25, fire: 5, medical: 30, cyclone: 14, earthquake: 0 },
  { day: 'Thu', flood: 32, fire: 4, medical: 28, cyclone: 20, earthquake: 0 },
  { day: 'Fri', flood: 40, fire: 6, medical: 35, cyclone: 28, earthquake: 2 },
  { day: 'Sat', flood: 28, fire: 3, medical: 31, cyclone: 18, earthquake: 0 },
  { day: 'Sun', flood: 19, fire: 2, medical: 26, cyclone: 12, earthquake: 0 },
];

export const CITY_SOS_DISTRIBUTION = [
  { city: 'Hyderabad', active: 5, resolved: 48, total: 53 },
  { city: 'Vijayawada', active: 3, resolved: 35, total: 38 },
  { city: 'Bengaluru', active: 2, resolved: 22, total: 24 },
  { city: 'Chennai', active: 1, resolved: 15, total: 16 },
  { city: 'Visakhapatnam', active: 1, resolved: 8, total: 9 },
];

export const AI_EMERGENCY_INSIGHTS = [
  {
    id: 'ai-01',
    type: 'High-Risk Zone Alert',
    title: 'Predicted Flood Hotspot: Musi River Basin (Hyderabad)',
    severity: 'Critical',
    description: 'Heavy rainfall upstream indicates potential overflowing in low-lying Moosarambagh & Amberpet within 3 hours.',
    predictionScore: 92,
    recommendation: 'Deploy additional NDRF volunteers & activate 3 emergency schools as high-ground shelters.',
    actionType: 'deploy_volunteers',
    actionLabel: 'Deploy Additional Volunteers',
  },
  {
    id: 'ai-02',
    type: 'Shelter Overcrowding',
    title: 'Gachibowli Indoor Stadium Shelter at 88% Capacity',
    severity: 'High',
    description: 'Incoming flood victims from Kondapur exceed planned capacity. 120 more beds required.',
    predictionScore: 85,
    recommendation: 'Increase shelter capacity & route new arrivals to HITEC City Community Center.',
    actionType: 'increase_capacity',
    actionLabel: 'Increase Shelter Capacity',
  },
  {
    id: 'ai-03',
    type: 'Medical Shortage',
    title: 'Oxygen & Antivenom Shortage in Krishna District Hospital',
    severity: 'High',
    description: 'Flood-borne snakebite and respiratory cases spiked by 40% in Vijayawada East.',
    predictionScore: 88,
    recommendation: 'Dispatch 108 emergency supply van with priority green corridor route.',
    actionType: 'dispatch_ambulances',
    actionLabel: 'Dispatch Ambulances & Supplies',
  },
  {
    id: 'ai-04',
    type: 'Traffic Congestion',
    title: 'Benz Circle Flyover Blocked by Waterlogging',
    severity: 'Medium',
    description: 'Emergency response vehicles delayed by 14 minutes due to stranded vehicles.',
    predictionScore: 78,
    recommendation: 'Activate green corridor with Traffic Police & alert nearby hospitals.',
    actionType: 'green_corridor',
    actionLabel: 'Activate Green Corridor',
  },
];
