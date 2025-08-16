// BACKEND: Pet Health Scoring Service
// Implements comprehensive health scoring with BCS, nutrition, activity, and gamification

import { db } from '../db';
import { pets, petHealthScores, userAchievements, userStreaks } from '../schema';
import { eq, desc, and, gte } from 'drizzle-orm';

export interface HealthScoreInput {
  petId: string;
  bcsScore: number; // 1-9 scale
  nutritionData: {
    dailyFeeds: number;
    healthyChoices: number;
    consistentTiming: boolean;
  };
  activityData: {
    exerciseMinutes: number;
    playfulness: number; // 1-5 scale
    energyLevel: number; // 1-5 scale
  };
  healthMonitoring: {
    vetVisitRecent: boolean;
    medicationCompliance: boolean;
    weightTrend: 'gaining' | 'stable' | 'losing';
  };
}

export interface HealthScoreResult {
  overallScore: number;
  nutritionScore: number;
  activityScore: number;
  bcsScore: number;
  healthTrend: 'improving' | 'stable' | 'declining';
  recommendations: string[];
  achievements: Achievement[];
  streakUpdates: StreakUpdate[];
}

export interface Achievement {
  type: 'badge' | 'milestone' | 'streak';
  key: string;
  title: string;
  description: string;
  points: number;
  iconUrl?: string;
}

export interface StreakUpdate {
  type: 'daily_scan' | 'healthy_choices' | 'consistent_feeding';
  currentStreak: number;
  isNewRecord: boolean;
}

class HealthScoringService {
  /**
   * Calculate comprehensive health score for a pet
   */
  async calculateHealthScore(input: HealthScoreInput): Promise<HealthScoreResult> {
    const pet = await this.getPetDetails(input.petId);
    if (!pet) {
      throw new Error('Pet not found');
    }

    // Calculate individual component scores
    const bcsScore = this.calculateBCSScore(input.bcsScore, pet.species);
    const nutritionScore = this.calculateNutritionScore(input.nutritionData);
    const activityScore = this.calculateActivityScore(input.activityData, pet.age, pet.species);
    const healthMonitoringScore = this.calculateHealthMonitoringScore(input.healthMonitoring);

    // Calculate weighted overall score
    const overallScore = Math.round(
      bcsScore * 0.3 +
      nutritionScore * 0.35 +
      activityScore * 0.25 +
      healthMonitoringScore * 0.1
    );

    // Determine health trend
    const healthTrend = await this.calculateHealthTrend(input.petId, overallScore);

    // Generate recommendations
    const recommendations = this.generateRecommendations({
      bcsScore: input.bcsScore,
      nutritionScore,
      activityScore,
      pet
    });

    // Check for achievements
    const achievements = await this.checkAchievements(input.petId, {
      overallScore,
      nutritionScore,
      activityScore,
      bcsScore: input.bcsScore
    });

    // Update streaks
    const streakUpdates = await this.updateStreaks(pet.userId, input);

    // Save health score to database
    await this.saveHealthScore({
      petId: input.petId,
      overallScore,
      nutritionScore,
      activityScore,
      healthTrend,
      factors: {
        recentFeeds: input.nutritionData.dailyFeeds,
        healthyChoices: input.nutritionData.healthyChoices,
        consistentFeeding: input.nutritionData.consistentTiming,
        weightManagement: input.bcsScore >= 4 && input.bcsScore <= 6
      },
      recommendations
    });

    return {
      overallScore,
      nutritionScore,
      activityScore,
      bcsScore,
      healthTrend,
      recommendations,
      achievements,
      streakUpdates
    };
  }

  /**
   * Calculate BCS score with asymmetric penalties
   */
  private calculateBCSScore(bcs: number, species: string): number {
    const idealBCS = species === 'cat' ? 5 : 4.5;
    
    if (bcs === idealBCS) return 100;
    
    const deviation = Math.abs(bcs - idealBCS);
    
    // Asymmetric penalties: overweight is more concerning than underweight
    if (bcs > idealBCS) {
      // Overweight penalty: more severe
      return Math.max(0, 100 - (deviation * 25));
    } else {
      // Underweight penalty: less severe
      return Math.max(0, 100 - (deviation * 15));
    }
  }

  /**
   * Calculate nutrition score based on feeding patterns
   */
  private calculateNutritionScore(nutrition: HealthScoreInput['nutritionData']): number {
    let score = 0;
    
    // Daily feeds score (0-40 points)
    const feedRatio = Math.min(nutrition.healthyChoices / nutrition.dailyFeeds, 1);
    score += feedRatio * 40;
    
    // Consistency bonus (0-30 points)
    if (nutrition.consistentTiming) {
      score += 30;
    }
    
    // Frequency appropriateness (0-30 points)
    if (nutrition.dailyFeeds >= 2 && nutrition.dailyFeeds <= 4) {
      score += 30;
    } else if (nutrition.dailyFeeds === 1 || nutrition.dailyFeeds === 5) {
      score += 20;
    } else {
      score += 10;
    }
    
    return Math.min(100, Math.round(score));
  }

  /**
   * Calculate activity score based on exercise and energy levels
   */
  private calculateActivityScore(
    activity: HealthScoreInput['activityData'],
    petAge: number | null,
    species: string
  ): number {
    let score = 0;
    
    // Age-adjusted exercise expectations
    const ageInYears = petAge ? petAge / 12 : 3; // Default to 3 years if unknown
    let expectedMinutes = species === 'dog' ? 60 : 30; // Base expectations
    
    if (ageInYears < 1) expectedMinutes *= 0.7; // Puppies/kittens
    else if (ageInYears > 7) expectedMinutes *= 0.6; // Seniors
    
    // Exercise score (0-50 points)
    const exerciseRatio = Math.min(activity.exerciseMinutes / expectedMinutes, 1.5);
    score += Math.min(exerciseRatio * 50, 50);
    
    // Playfulness score (0-25 points)
    score += (activity.playfulness / 5) * 25;
    
    // Energy level score (0-25 points)
    score += (activity.energyLevel / 5) * 25;
    
    return Math.min(100, Math.round(score));
  }

  /**
   * Calculate health monitoring score
   */
  private calculateHealthMonitoringScore(
    monitoring: HealthScoreInput['healthMonitoring']
  ): number {
    let score = 0;
    
    if (monitoring.vetVisitRecent) score += 40;
    if (monitoring.medicationCompliance) score += 30;
    
    // Weight trend scoring
    switch (monitoring.weightTrend) {
      case 'stable':
        score += 30;
        break;
      case 'gaining':
      case 'losing':
        score += 15; // Concerning but not necessarily bad
        break;
    }
    
    return Math.min(100, score);
  }

  /**
   * Calculate health trend based on historical data
   */
  private async calculateHealthTrend(
    petId: string,
    currentScore: number
  ): Promise<'improving' | 'stable' | 'declining'> {
    const recentScores = await db
      .select({ overallScore: petHealthScores.overallScore })
      .from(petHealthScores)
      .where(eq(petHealthScores.petId, petId))
      .orderBy(desc(petHealthScores.calculatedAt))
      .limit(5);
    
    if (recentScores.length < 2) return 'stable';
    
    const previousScore = recentScores[0].overallScore;
    const scoreDiff = currentScore - previousScore;
    
    if (scoreDiff >= 5) return 'improving';
    if (scoreDiff <= -5) return 'declining';
    return 'stable';
  }

  /**
   * Generate personalized recommendations
   */
  private generateRecommendations(data: {
    bcsScore: number;
    nutritionScore: number;
    activityScore: number;
    pet: any;
  }): string[] {
    const recommendations: string[] = [];
    
    // BCS recommendations
    if (data.bcsScore > 6) {
      recommendations.push('کاهش وزن: مقدار غذا را کم کرده و فعالیت بدنی را افزایش دهید');
    } else if (data.bcsScore < 4) {
      recommendations.push('افزایش وزن: مقدار غذا را افزایش داده و با دامپزشک مشورت کنید');
    }
    
    // Nutrition recommendations
    if (data.nutritionScore < 70) {
      recommendations.push('بهبود تغذیه: غذاهای با کیفیت بالاتر انتخاب کرده و برنامه غذایی منظم داشته باشید');
    }
    
    // Activity recommendations
    if (data.activityScore < 60) {
      recommendations.push('افزایش فعالیت: زمان بازی و ورزش روزانه را افزایش دهید');
    }
    
    // Breed-specific recommendations
    if (data.pet.breed) {
      const breedRecommendations = this.getBreedSpecificRecommendations(data.pet.breed);
      recommendations.push(...breedRecommendations);
    }
    
    return recommendations;
  }

  /**
   * Get breed-specific recommendations
   */
  private getBreedSpecificRecommendations(breed: string): string[] {
    const breedMap: Record<string, string[]> = {
      'persian': ['مراقبت ویژه از موی بلند', 'کنترل مشکلات تنفسی'],
      'golden_retriever': ['کنترل وزن به دلیل تمایل به چاقی', 'ورزش منظم روزانه'],
      'bulldog': ['مراقبت از مشکلات تنفسی', 'اجتناب از ورزش شدید در هوای گرم'],
      // Add more breed-specific recommendations
    };
    
    return breedMap[breed.toLowerCase()] || [];
  }

  /**
   * Check and award achievements
   */
  private async checkAchievements(
    petId: string,
    scores: { overallScore: number; nutritionScore: number; activityScore: number; bcsScore: number }
  ): Promise<Achievement[]> {
    const achievements: Achievement[] = [];
    
    // Perfect health score achievement
    if (scores.overallScore >= 95) {
      achievements.push({
        type: 'badge',
        key: 'perfect_health',
        title: 'سلامت کامل',
        description: 'حیوان خانگی شما در بهترین وضعیت سلامتی قرار دارد',
        points: 100
      });
    }
    
    // Ideal weight achievement
    if (scores.bcsScore >= 4 && scores.bcsScore <= 6) {
      achievements.push({
        type: 'badge',
        key: 'ideal_weight',
        title: 'وزن ایده‌آل',
        description: 'حیوان خانگی شما وزن مناسبی دارد',
        points: 50
      });
    }
    
    // Nutrition master achievement
    if (scores.nutritionScore >= 90) {
      achievements.push({
        type: 'badge',
        key: 'nutrition_master',
        title: 'استاد تغذیه',
        description: 'تغذیه عالی برای حیوان خانگی‌تان',
        points: 75
      });
    }
    
    return achievements;
  }

  /**
   * Update user streaks
   */
  private async updateStreaks(
    userId: string,
    input: HealthScoreInput
  ): Promise<StreakUpdate[]> {
    const updates: StreakUpdate[] = [];
    
    // Daily scan streak
    const dailyScanStreak = await this.updateStreak(userId, 'daily_scan');
    updates.push({
      type: 'daily_scan',
      currentStreak: dailyScanStreak.currentStreak,
      isNewRecord: dailyScanStreak.isNewRecord
    });
    
    // Healthy choices streak
    if (input.nutritionData.healthyChoices > 0) {
      const healthyStreak = await this.updateStreak(userId, 'healthy_choices');
      updates.push({
        type: 'healthy_choices',
        currentStreak: healthyStreak.currentStreak,
        isNewRecord: healthyStreak.isNewRecord
      });
    }
    
    // Consistent feeding streak
    if (input.nutritionData.consistentTiming) {
      const feedingStreak = await this.updateStreak(userId, 'consistent_feeding');
      updates.push({
        type: 'consistent_feeding',
        currentStreak: feedingStreak.currentStreak,
        isNewRecord: feedingStreak.isNewRecord
      });
    }
    
    return updates;
  }

  /**
   * Update individual streak
   */
  private async updateStreak(
    userId: string,
    streakType: string
  ): Promise<{ currentStreak: number; isNewRecord: boolean }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingStreak = await db
      .select()
      .from(userStreaks)
      .where(
        and(
          eq(userStreaks.userId, userId),
          eq(userStreaks.streakType, streakType)
        )
      )
      .limit(1);
    
    if (existingStreak.length === 0) {
      // Create new streak
      await db.insert(userStreaks).values({
        userId,
        streakType,
        currentStreak: 1,
        longestStreak: 1,
        lastActivityDate: today,
        streakStartDate: today,
        isActive: true
      });
      
      return { currentStreak: 1, isNewRecord: true };
    }
    
    const streak = existingStreak[0];
    const lastActivity = new Date(streak.lastActivityDate!);
    const daysDiff = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    let newCurrentStreak = streak.currentStreak || 0;
    let isNewRecord = false;
    
    if (daysDiff === 1) {
      // Continue streak
      newCurrentStreak = (streak.currentStreak || 0) + 1;
    } else if (daysDiff > 1) {
      // Reset streak
      newCurrentStreak = 1;
    }
    // If daysDiff === 0, same day activity, don't change streak
    
    const newLongestStreak = Math.max(streak.longestStreak || 0, newCurrentStreak);
    isNewRecord = newLongestStreak > (streak.longestStreak || 0);
    
    await db
      .update(userStreaks)
      .set({
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastActivityDate: today,
        updatedAt: new Date()
      })
      .where(eq(userStreaks.id, streak.id));
    
    return { currentStreak: newCurrentStreak, isNewRecord };
  }

  /**
   * Get pet details
   */
  private async getPetDetails(petId: string) {
    const result = await db
      .select()
      .from(pets)
      .where(eq(pets.id, petId))
      .limit(1);
    
    return result[0] || null;
  }

  /**
   * Save health score to database
   */
  private async saveHealthScore(data: {
    petId: string;
    overallScore: number;
    nutritionScore: number;
    activityScore: number;
    healthTrend: 'improving' | 'stable' | 'declining';
    factors: any;
    recommendations: string[];
  }) {
    await db.insert(petHealthScores).values({
      petId: data.petId,
      overallScore: data.overallScore,
      nutritionScore: data.nutritionScore,
      activityScore: data.activityScore,
      healthTrend: data.healthTrend,
      factors: data.factors,
      recommendations: data.recommendations
    });
  }
}

export const healthScoringService = new HealthScoringService();