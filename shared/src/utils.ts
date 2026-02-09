/**
 * Calculate distance between two coordinates using the Haversine formula
 * @returns distance in kilometers
 */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Calculate the matching score between a shift and a worker
 */
export function calculateMatchScore(params: {
  distanceKm: number;
  maxRadiusKm: number;
  matchingSkillCount: number;
  totalRequiredSkills: number;
  workerRating: number;
  reliabilityScore: number;
  experienceHours: number;
  avgResponseMinutes: number;
}): {
  total: number;
  breakdown: {
    proximity: number;
    skillMatch: number;
    rating: number;
    reliability: number;
    experience: number;
    responseSpeed: number;
  };
} {
  // Proximity: 1.0 at 0km, 0.0 at maxRadius
  const proximity = Math.max(0, 1 - params.distanceKm / params.maxRadiusKm);

  // Skill match: ratio of matching skills
  const skillMatch =
    params.totalRequiredSkills > 0
      ? params.matchingSkillCount / params.totalRequiredSkills
      : 1;

  // Rating: normalized 0-1 (ratings are 1-5)
  const rating = (params.workerRating - 1) / 4;

  // Reliability: already 0-1
  const reliability = params.reliabilityScore;

  // Experience: logarithmic scaling, caps at ~500 hours
  const experience = Math.min(1, Math.log(1 + params.experienceHours) / Math.log(501));

  // Response speed: faster is better, cap at 60 minutes
  const responseSpeed = Math.max(0, 1 - params.avgResponseMinutes / 60);

  const total =
    0.25 * proximity +
    0.30 * skillMatch +
    0.20 * rating +
    0.15 * reliability +
    0.05 * experience +
    0.05 * responseSpeed;

  return {
    total: Math.round(total * 100) / 100,
    breakdown: {
      proximity: Math.round(proximity * 100) / 100,
      skillMatch: Math.round(skillMatch * 100) / 100,
      rating: Math.round(rating * 100) / 100,
      reliability: Math.round(reliability * 100) / 100,
      experience: Math.round(experience * 100) / 100,
      responseSpeed: Math.round(responseSpeed * 100) / 100,
    },
  };
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Calculate shift duration in hours
 */
export function getShiftDurationHours(startTime: Date, endTime: Date): number {
  const diffMs = new Date(endTime).getTime() - new Date(startTime).getTime();
  return diffMs / (1000 * 60 * 60);
}

/**
 * Calculate total shift cost
 */
export function calculateShiftCost(
  hourlyRate: number,
  startTime: Date,
  endTime: Date,
): { totalCost: number; businessFee: number; workerFee: number; workerPayout: number } {
  const hours = getShiftDurationHours(startTime, endTime);
  const totalCost = hourlyRate * hours;
  const businessFee = totalCost * 0.10;
  const workerFee = totalCost * 0.05;
  const workerPayout = totalCost - workerFee;

  return {
    totalCost: Math.round(totalCost * 100) / 100,
    businessFee: Math.round(businessFee * 100) / 100,
    workerFee: Math.round(workerFee * 100) / 100,
    workerPayout: Math.round(workerPayout * 100) / 100,
  };
}
