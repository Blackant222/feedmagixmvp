'use client';

// FRONTEND: AI-Powered Food Comparison with Multi-Image Upload
// Persian RTL interface for comparing pet foods

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  Camera, 
  X, 
  Star, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Heart,
  Shield,
  Award,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FoodItem {
  id: string;
  name: string;
  brand: string;
  image: string;
  nutritionScore: number;
  healthScore: number;
  ingredients: string[];
  analysis: {
    protein: number;
    fat: number;
    fiber: number;
    moisture: number;
    calories: number;
  };
  pros: string[];
  cons: string[];
  recommendation: 'excellent' | 'good' | 'fair' | 'poor';
  suitability: {
    age: string[];
    breed: string[];
    healthConditions: string[];
  };
}

interface ComparisonResult {
  foods: FoodItem[];
  winner: string;
  summary: string;
  recommendations: string[];
  healthImpact: {
    shortTerm: string;
    longTerm: string;
  };
}

interface FoodComparisonProps {
  petId: string;
  petName: string;
  petBreed?: string;
  petAge?: number;
  onComparisonComplete?: (result: ComparisonResult) => void;
}

const FoodComparison: React.FC<FoodComparisonProps> = ({
  petId,
  petName,
  petBreed,
  petAge,
  onComparisonComplete
}) => {
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [selectedTab, setSelectedTab] = useState('upload');

  const handleImageUpload = useCallback((files: FileList | null) => {
    if (!files) return;
    
    const newImages = Array.from(files).filter(file => {
      return file.type.startsWith('image/') && uploadedImages.length < 4;
    });
    
    setUploadedImages(prev => [...prev, ...newImages].slice(0, 4));
  }, [uploadedImages.length]);

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const analyzeImages = async () => {
    if (uploadedImages.length < 2) return;
    
    setIsAnalyzing(true);
    
    try {
      // Simulate AI analysis - in real implementation, this would call your AI service
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock comparison result
      const mockResult: ComparisonResult = {
        foods: [
          {
            id: '1',
            name: 'غذای خشک پریمیوم',
            brand: 'برند A',
            image: URL.createObjectURL(uploadedImages[0]),
            nutritionScore: 92,
            healthScore: 88,
            ingredients: ['گوشت مرغ', 'برنج قهوه‌ای', 'سبزیجات', 'ویتامین‌ها'],
            analysis: {
              protein: 28,
              fat: 15,
              fiber: 4,
              moisture: 10,
              calories: 380
            },
            pros: [
              'پروتئین بالا از منابع طبیعی',
              'بدون مواد نگهدارنده مصنوعی',
              'غنی از ویتامین‌ها'
            ],
            cons: [
              'قیمت بالا',
              'ممکن است برای معده حساس مناسب نباشد'
            ],
            recommendation: 'excellent',
            suitability: {
              age: ['بالغ', 'سالمند'],
              breed: ['همه نژادها'],
              healthConditions: ['سلامت عمومی']
            }
          },
          {
            id: '2',
            name: 'غذای خشک اقتصادی',
            brand: 'برند B',
            image: URL.createObjectURL(uploadedImages[1]),
            nutritionScore: 65,
            healthScore: 58,
            ingredients: ['آرد گوشت', 'ذرت', 'سویا', 'مواد نگهدارنده'],
            analysis: {
              protein: 22,
              fat: 12,
              fiber: 3,
              moisture: 12,
              calories: 350
            },
            pros: [
              'قیمت مناسب',
              'در دسترس',
              'طعم خوب'
            ],
            cons: [
              'کیفیت پروتئین پایین',
              'حاوی مواد نگهدارنده',
              'ارزش غذایی کمتر'
            ],
            recommendation: 'fair',
            suitability: {
              age: ['بالغ'],
              breed: ['نژادهای متوسط'],
              healthConditions: ['بدون مشکل خاص']
            }
          }
        ],
        winner: '1',
        summary: 'غذای برند A با امتیاز ۹۲ برنده این مقایسه است. کیفیت مواد اولیه و ارزش غذایی بالاتری دارد.',
        recommendations: [
          `برای ${petName}، غذای برند A توصیه می‌شود`,
          'تغییر تدریجی غذا در طول ۷-۱۰ روز',
          'نظارت بر واکنش دستگاه گوارش'
        ],
        healthImpact: {
          shortTerm: 'بهبود انرژی و کیفیت مو در ۲-۴ هفته',
          longTerm: 'حفظ وزن مناسب و سلامت دستگاه گوارش'
        }
      };
      
      setComparisonResult(mockResult);
      setSelectedTab('results');
      onComparisonComplete?.(mockResult);
      
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'fair': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'poor': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRecommendationText = (recommendation: string) => {
    switch (recommendation) {
      case 'excellent': return 'عالی';
      case 'good': return 'خوب';
      case 'fair': return 'متوسط';
      case 'poor': return 'ضعیف';
      default: return 'نامشخص';
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'excellent': return <Award className="h-4 w-4" />;
      case 'good': return <CheckCircle className="h-4 w-4" />;
      case 'fair': return <Minus className="h-4 w-4" />;
      case 'poor': return <AlertTriangle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6 rtl" dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-3 space-x-reverse">
            <Zap className="h-6 w-6 text-blue-600" />
            <span>مقایسه هوشمند غذای حیوانات</span>
          </CardTitle>
          <p className="text-gray-600">
            تصاویر غذاهای مختلف را آپلود کنید تا بهترین انتخاب برای {petName} را پیدا کنیم
          </p>
        </CardHeader>
      </Card>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">آپلود تصاویر</TabsTrigger>
          <TabsTrigger value="results" disabled={!comparisonResult}>
            نتایج مقایسه
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          {/* Upload Section */}
          <Card>
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e.target.files)}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      تصاویر غذا را آپلود کنید
                    </h3>
                    <p className="text-gray-500">
                      حداقل ۲ و حداکثر ۴ تصویر از غذاهای مختلف
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      فرمت‌های پشتیبانی شده: JPG, PNG, WebP
                    </p>
                  </label>
                </div>

                {/* Uploaded Images Preview */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uploadedImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={URL.createObjectURL(image)}
                          alt={`غذا ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                          غذا {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-center space-x-4 space-x-reverse">
                  <Button
                    onClick={analyzeImages}
                    disabled={uploadedImages.length < 2 || isAnalyzing}
                    className="bg-blue-600 hover:bg-blue-700 px-8"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2" />
                        در حال تحلیل...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 ml-2" />
                        شروع مقایسه هوشمند
                      </>
                    )}
                  </Button>
                </div>

                {uploadedImages.length < 2 && (
                  <p className="text-sm text-gray-500">
                    برای شروع مقایسه، حداقل ۲ تصویر آپلود کنید
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          {comparisonResult && (
            <>
              {/* Winner Announcement */}
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 space-x-reverse">
                      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                        <Award className="h-8 w-8 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-green-800 mb-1">
                          برنده: {comparisonResult.foods.find(f => f.id === comparisonResult.winner)?.name}
                        </h3>
                        <p className="text-green-700">{comparisonResult.summary}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-green-600">
                        {comparisonResult.foods.find(f => f.id === comparisonResult.winner)?.nutritionScore}
                      </div>
                      <div className="text-sm text-green-600">امتیاز کلی</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {comparisonResult.foods.map((food, index) => (
                  <Card key={food.id} className={cn(
                    "transition-all duration-300",
                    food.id === comparisonResult.winner 
                      ? "ring-2 ring-green-500 bg-green-50" 
                      : "hover:shadow-lg"
                  )}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">{food.name}</CardTitle>
                          <p className="text-gray-600">{food.brand}</p>
                        </div>
                        <div className={cn(
                          "px-3 py-1 rounded-full border text-sm font-medium flex items-center space-x-1 space-x-reverse",
                          getRecommendationColor(food.recommendation)
                        )}>
                          {getRecommendationIcon(food.recommendation)}
                          <span>{getRecommendationText(food.recommendation)}</span>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      {/* Food Image */}
                      <img
                        src={food.image}
                        alt={food.name}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      
                      {/* Scores */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium">تغذیه</span>
                            <span className="text-sm font-bold">{food.nutritionScore}</span>
                          </div>
                          <Progress value={food.nutritionScore} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium">سلامت</span>
                            <span className="text-sm font-bold">{food.healthScore}</span>
                          </div>
                          <Progress value={food.healthScore} className="h-2" />
                        </div>
                      </div>
                      
                      {/* Nutrition Analysis */}
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <h4 className="font-medium mb-2">تحلیل تغذیه‌ای</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>پروتئین: {food.analysis.protein}%</div>
                          <div>چربی: {food.analysis.fat}%</div>
                          <div>فیبر: {food.analysis.fiber}%</div>
                          <div>رطوبت: {food.analysis.moisture}%</div>
                        </div>
                        <div className="mt-2 text-sm font-medium">
                          کالری: {food.analysis.calories} در ۱۰۰ گرم
                        </div>
                      </div>
                      
                      {/* Pros and Cons */}
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-green-700 mb-2 flex items-center">
                            <CheckCircle className="h-4 w-4 ml-1" />
                            نقاط قوت
                          </h4>
                          <ul className="text-sm space-y-1">
                            {food.pros.map((pro, i) => (
                              <li key={i} className="flex items-start">
                                <span className="w-1 h-1 bg-green-500 rounded-full mt-2 ml-2 flex-shrink-0" />
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-red-700 mb-2 flex items-center">
                            <AlertTriangle className="h-4 w-4 ml-1" />
                            نقاط ضعف
                          </h4>
                          <ul className="text-sm space-y-1">
                            {food.cons.map((con, i) => (
                              <li key={i} className="flex items-start">
                                <span className="w-1 h-1 bg-red-500 rounded-full mt-2 ml-2 flex-shrink-0" />
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 space-x-reverse">
                    <Heart className="h-5 w-5 text-red-500" />
                    <span>توصیه‌های تخصصی</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">توصیه‌های کلی</h4>
                      <ul className="space-y-2">
                        {comparisonResult.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start space-x-2 space-x-reverse">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-3">تأثیر بر سلامت</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <h5 className="font-medium text-blue-800 mb-1">کوتاه‌مدت</h5>
                          <p className="text-sm text-blue-700">{comparisonResult.healthImpact.shortTerm}</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg">
                          <h5 className="font-medium text-green-800 mb-1">بلندمدت</h5>
                          <p className="text-sm text-green-700">{comparisonResult.healthImpact.longTerm}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FoodComparison;