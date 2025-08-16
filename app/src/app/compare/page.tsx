'use client';

import React, { useState, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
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
  Zap,
  Heart,
  Shield,
  Award,
  Info,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FoodAnalysis {
  id: string;
  name: string;
  brand: string;
  image: string;
  overallScore: number;
  nutritionScore: number;
  healthScore: number;
  ingredients: string[];
  analysis: {
    protein: number;
    fat: number;
    fiber: number;
    moisture: number;
    calories: number;
    carbs: number;
  };
  pros: string[];
  cons: string[];
  recommendation: 'excellent' | 'good' | 'fair' | 'poor';
  suitability: {
    age: string[];
    breed: string[];
    healthConditions: string[];
  };
  aiInsights: string;
}

interface ComparisonResult {
  foods: FoodAnalysis[];
  winner: string;
  summary: string;
  recommendations: string[];
  healthImpact: {
    shortTerm: string;
    longTerm: string;
  };
}

export default function FoodComparison() {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [analyzedFoods, setAnalyzedFoods] = useState<FoodAnalysis[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [activeTab, setActiveTab] = useState('upload');

  const handleFileUpload = useCallback((files: FileList | null) => {
    if (!files) return;
    
    const newFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/') && uploadedFiles.length + Array.from(files).length <= 5
    );
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
  }, [uploadedFiles.length]);

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const analyzeFood = async (file: File): Promise<FoodAnalysis> => {
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
    
    const mockAnalysis: FoodAnalysis = {
      id: Math.random().toString(36).substr(2, 9),
      name: `غذای ${Math.random() > 0.5 ? 'خشک' : 'مرطوب'} ${Math.random() > 0.5 ? 'سگ' : 'گربه'}`,
      brand: ['رویال کنین', 'پدیگری', 'پرو پلن', 'هیلز'][Math.floor(Math.random() * 4)],
      image: URL.createObjectURL(file),
      overallScore: Math.floor(Math.random() * 40) + 60,
      nutritionScore: Math.floor(Math.random() * 30) + 70,
      healthScore: Math.floor(Math.random() * 35) + 65,
      ingredients: [
        'گوشت مرغ', 'برنج قهوه‌ای', 'جو دوسر', 'چربی مرغ', 
        'ویتامین E', 'ویتامین A', 'کلسیم', 'فسفر'
      ],
      analysis: {
        protein: Math.floor(Math.random() * 15) + 20,
        fat: Math.floor(Math.random() * 10) + 8,
        fiber: Math.floor(Math.random() * 5) + 2,
        moisture: Math.floor(Math.random() * 20) + 8,
        calories: Math.floor(Math.random() * 100) + 350,
        carbs: Math.floor(Math.random() * 20) + 30
      },
      pros: ['پروتئین بالا', 'قابل هضم', 'حاوی ویتامین‌های ضروری'],
      cons: ['قیمت بالا', 'حاوی غلات'],
      recommendation: ['excellent', 'good', 'fair', 'poor'][Math.floor(Math.random() * 4)] as any,
      suitability: {
        age: ['توله', 'بالغ', 'مسن'],
        breed: ['همه نژادها'],
        healthConditions: ['سالم', 'حساسیت غذایی']
      },
      aiInsights: 'این غذا دارای ترکیب متعادلی از پروتئین و کربوهیدرات است که برای حیوانات بالغ مناسب می‌باشد.'
    };
    
    return mockAnalysis;
  };

  const handleAnalyzeAll = async () => {
    if (uploadedFiles.length === 0) return;
    
    setIsAnalyzing(true);
    setActiveTab('analysis');
    
    try {
      const analyses = await Promise.all(
        uploadedFiles.map(file => analyzeFood(file))
      );
      
      setAnalyzedFoods(analyses);
      
      // Generate comparison result
      const winner = analyses.reduce((prev, current) => 
        prev.overallScore > current.overallScore ? prev : current
      );
      
      const comparisonResult: ComparisonResult = {
        foods: analyses,
        winner: winner.name,
        summary: `از بین ${analyses.length} غذای تحلیل شده، ${winner.name} با امتیاز ${winner.overallScore} بهترین انتخاب است.`,
        recommendations: [
          'غذای انتخابی را به تدریج جایگزین غذای فعلی کنید',
          'مقدار غذا را بر اساس وزن و سن حیوان تنظیم کنید',
          'همیشه آب تمیز در دسترس حیوان قرار دهید'
        ],
        healthImpact: {
          shortTerm: 'بهبود هضم و افزایش انرژی در ۱-۲ هفته اول',
          longTerm: 'تقویت سیستم ایمنی و بهبود کیفیت پوست و مو'
        }
      };
      
      setComparisonResult(comparisonResult);
      setActiveTab('results');
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-error-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'excellent': return <Award className="w-5 h-5 text-success-600" />;
      case 'good': return <CheckCircle className="w-5 h-5 text-primary-600" />;
      case 'fair': return <Info className="w-5 h-5 text-warning-600" />;
      case 'poor': return <AlertTriangle className="w-5 h-5 text-error-600" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-background-primary p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-h1 font-bold text-text-primary persian-heading mb-4">
              مقایسه هوشمند غذای حیوانات
            </h1>
            <p className="text-text-secondary persian-body">
              تا ۵ نوع غذا را آپلود کرده و با هوش مصنوعی تحلیل و مقایسه کنید
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upload" className="persian-body">
                <Upload className="w-4 h-4 ml-2" />
                آپلود تصاویر
              </TabsTrigger>
              <TabsTrigger value="analysis" className="persian-body" disabled={uploadedFiles.length === 0}>
                <Zap className="w-4 h-4 ml-2" />
                تحلیل هوشمند
              </TabsTrigger>
              <TabsTrigger value="results" className="persian-body" disabled={!comparisonResult}>
                <Star className="w-4 h-4 ml-2" />
                نتایج مقایسه
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6">
              {/* Upload Area */}
              <Card variant="glass">
                <CardContent className="p-8">
                  <div 
                    className="border-2 border-dashed border-primary-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer"
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <Upload className="w-12 h-12 text-primary-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-text-primary persian-heading mb-2">
                      تصاویر غذای حیوان خانگی را آپلود کنید
                    </h3>
                    <p className="text-text-secondary persian-body mb-4">
                      حداکثر ۵ تصویر • فرمت‌های JPG، PNG، WEBP
                    </p>
                    <Button>
                      <Camera className="w-4 h-4 ml-2" />
                      انتخاب تصاویر
                    </Button>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="persian-heading">
                      تصاویر آپلود شده ({uploadedFiles.length}/5)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Food ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <Button
                            variant="danger"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeFile(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                          <div className="absolute bottom-2 left-2 right-2">
                            <Badge variant="secondary" className="text-xs truncate">
                              {file.name}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-center">
                      <Button 
                        onClick={handleAnalyzeAll}
                        size="lg"
                        disabled={uploadedFiles.length === 0}
                      >
                        <Zap className="w-5 h-5 ml-2" />
                        شروع تحلیل هوشمند
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="analysis" className="space-y-6">
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle className="persian-heading flex items-center">
                    {isAnalyzing && <Loader2 className="w-5 h-5 animate-spin ml-2" />}
                    تحلیل هوشمند در حال انجام...
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isAnalyzing ? (
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="animate-pulse">
                          <Zap className="w-16 h-16 text-primary-500 mx-auto mb-4" />
                        </div>
                        <p className="text-text-secondary persian-body">
                          هوش مصنوعی در حال تحلیل تصاویر شما...
                        </p>
                      </div>
                      <Progress value={33} className="w-full" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {uploadedFiles.map((file, index) => (
                          <div key={index} className="flex items-center space-x-3 space-x-reverse">
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`Analyzing ${index + 1}`}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                            <div className="flex-1">
                              <p className="font-medium persian-body">{file.name}</p>
                              <p className="text-sm text-text-secondary persian-body">
                                در حال تحلیل مواد تشکیل‌دهنده...
                              </p>
                            </div>
                            <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <CheckCircle className="w-16 h-16 text-success-500 mx-auto mb-4" />
                      <p className="text-success-600 font-medium persian-body">
                        تحلیل با موفقیت تکمیل شد!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="results" className="space-y-6">
              {comparisonResult && (
                <>
                  {/* Winner Card */}
                  <Card variant="elevated" className="border-success-200 bg-success-50">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="persian-heading flex items-center">
                          <Award className="w-6 h-6 text-success-600 ml-2" />
                          برنده مقایسه
                        </CardTitle>
                        <Badge variant="success" className="text-lg px-4 py-2">
                          {comparisonResult.winner}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-success-700 persian-body text-lg">
                        {comparisonResult.summary}
                      </p>
                    </CardContent>
                  </Card>

                  {/* Detailed Comparison */}
                  <Card variant="elevated">
                    <CardHeader>
                      <CardTitle className="persian-heading">مقایسه تفصیلی</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b">
                              <th className="text-right p-4 persian-body font-medium">ویژگی</th>
                              {analyzedFoods.map((food) => (
                                <th key={food.id} className="text-center p-4 persian-body font-medium">
                                  <div className="space-y-2">
                                    <img 
                                      src={food.image} 
                                      alt={food.name}
                                      className="w-16 h-16 object-cover rounded-lg mx-auto"
                                    />
                                    <div>{food.name}</div>
                                    <div className="text-sm text-text-secondary">{food.brand}</div>
                                  </div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="p-4 persian-body font-medium">امتیاز کلی</td>
                              {analyzedFoods.map((food) => (
                                <td key={food.id} className="text-center p-4">
                                  <Badge variant={getScoreBadge(food.overallScore)} className="text-lg">
                          {food.overallScore}
                        </Badge>
                                </td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="p-4 persian-body font-medium">پروتئین (%)</td>
                              {analyzedFoods.map((food) => (
                                <td key={food.id} className="text-center p-4 persian-numbers font-medium">
                                  {food.analysis.protein}%
                                </td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="p-4 persian-body font-medium">چربی (%)</td>
                              {analyzedFoods.map((food) => (
                                <td key={food.id} className="text-center p-4 persian-numbers font-medium">
                                  {food.analysis.fat}%
                                </td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="p-4 persian-body font-medium">فیبر (%)</td>
                              {analyzedFoods.map((food) => (
                                <td key={food.id} className="text-center p-4 persian-numbers font-medium">
                                  {food.analysis.fiber}%
                                </td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="p-4 persian-body font-medium">کالری (در ۱۰۰گرم)</td>
                              {analyzedFoods.map((food) => (
                                <td key={food.id} className="text-center p-4 persian-numbers font-medium">
                                  {food.analysis.calories}
                                </td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="p-4 persian-body font-medium">توصیه</td>
                              {analyzedFoods.map((food) => (
                                <td key={food.id} className="text-center p-4">
                                  <div className="flex items-center justify-center">
                                    {getRecommendationIcon(food.recommendation)}
                                  </div>
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recommendations */}
                  <Card variant="elevated">
                    <CardHeader>
                      <CardTitle className="persian-heading flex items-center">
                        <Heart className="w-5 h-5 text-primary-600 ml-2" />
                        توصیه‌های تغذیه‌ای
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {comparisonResult.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start space-x-3 space-x-reverse">
                          <CheckCircle className="w-5 h-5 text-success-600 mt-0.5 flex-shrink-0" />
                          <p className="persian-body">{rec}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Health Impact */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <Card variant="elevated">
                      <CardHeader>
                        <CardTitle className="persian-heading flex items-center">
                          <TrendingUp className="w-5 h-5 text-primary-600 ml-2" />
                          تأثیر کوتاه‌مدت
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="persian-body">{comparisonResult.healthImpact.shortTerm}</p>
                      </CardContent>
                    </Card>
                    <Card variant="elevated">
                      <CardHeader>
                        <CardTitle className="persian-heading flex items-center">
                          <Shield className="w-5 h-5 text-success-600 ml-2" />
                          تأثیر بلندمدت
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="persian-body">{comparisonResult.healthImpact.longTerm}</p>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
}