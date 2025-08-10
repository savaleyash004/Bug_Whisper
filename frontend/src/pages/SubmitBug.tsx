import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bug, ArrowLeft, Upload, Zap, Code, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { bugsAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const SubmitBug = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    stackTrace: '',
    code: '',
    language: '',
    framework: '',
    priority: 'medium'
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [submittedBug, setSubmittedBug] = useState<any>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to submit a bug report.",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const response = await bugsAPI.submitBug(formData);
      
      if (response.success) {
        setSubmittedBug(response.data.bugReport);
        setAnalysisResult(response.data.bugReport.aiAnalysis);
        
        toast({
          title: "Bug submitted successfully!",
          description: "Your bug has been analyzed with AI.",
        });
      } else {
        toast({
          title: "Submission failed",
          description: response.message || "Failed to submit bug report.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Submit bug error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit bug report.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center">
                <Bug className="h-8 w-8 text-purple-400" />
                <span className="ml-2 text-xl font-bold text-white">BugWhisperer</span>
              </Link>
            </div>
            <Link to="/" className="text-slate-300 hover:text-white transition-colors flex items-center">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Submit Form */}
          <div>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">Submit Your Bug</h1>
              <p className="text-slate-300 text-lg">
                Provide details about your bug and let AI generate a comprehensive analysis and solution.
              </p>
            </div>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Upload className="w-5 h-5 mr-2" />
                  Bug Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="title" className="text-slate-300">Bug Title</Label>
                    <Input
                      id="title"
                      placeholder="Brief description of the issue"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="bg-slate-900 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-slate-300">Description</Label>
                    <Textarea
                      id="description"
                      rows={4}
                      placeholder="Detailed description of the bug, when it occurs, and expected behavior"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      className="bg-slate-900 border-slate-600 text-white placeholder-slate-400"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="stackTrace" className="text-slate-300">Stack Trace / Error Message</Label>
                    <Textarea
                      id="stackTrace"
                      rows={6}
                      placeholder="Paste your stack trace or error message here"
                      value={formData.stackTrace}
                      onChange={(e) => handleInputChange('stackTrace', e.target.value)}
                      className="bg-slate-900 border-slate-600 text-white placeholder-slate-400 font-mono text-sm"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="code" className="text-slate-300">Problematic Code (Optional)</Label>
                    <Textarea
                      id="code"
                      rows={8}
                      placeholder="Paste relevant code that might be causing the issue"
                      value={formData.code}
                      onChange={(e) => handleInputChange('code', e.target.value)}
                      className="bg-slate-900 border-slate-600 text-white placeholder-slate-400 font-mono text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="language" className="text-slate-300">Programming Language</Label>
                      <Input
                        id="language"
                        placeholder="e.g., JavaScript, Python, Java"
                        value={formData.language}
                        onChange={(e) => handleInputChange('language', e.target.value)}
                        className="bg-slate-900 border-slate-600 text-white placeholder-slate-400"
                      />
                    </div>
                    <div>
                      <Label htmlFor="framework" className="text-slate-300">Framework</Label>
                      <Input
                        id="framework"
                        placeholder="e.g., React, Django, Spring"
                        value={formData.framework}
                        onChange={(e) => handleInputChange('framework', e.target.value)}
                        className="bg-slate-900 border-slate-600 text-white placeholder-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="priority" className="text-slate-300">Priority</Label>
                    <select
                      id="priority"
                      value={formData.priority}
                      onChange={(e) => handleInputChange('priority', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 text-white rounded-md px-3 py-2"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg"
                    disabled={isAnalyzing}
                  >
                    {isAnalyzing ? (
                      <>
                        <Zap className="w-5 h-5 mr-2 animate-pulse" />
                        Analyzing with AI...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Analyze Bug
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div>
            {isAnalyzing && (
              <Card className="bg-slate-800/50 border-slate-700 mb-6">
                <CardContent className="p-8 text-center">
                  <div className="animate-pulse">
                    <Zap className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">AI Analysis in Progress</h3>
                    <p className="text-slate-300">Processing your bug report...</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {analysisResult && submittedBug && (
              <div className="space-y-6">
                <div className="flex items-center text-green-400 mb-4">
                  <CheckCircle className="w-6 h-6 mr-2" />
                  <span className="text-lg font-semibold">Analysis Complete</span>
                </div>

                {/* Confidence Score */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">AI Confidence</span>
                      <span className="text-purple-400 font-semibold">{analysisResult.confidence}%</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Reproduction Steps */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-lg">🧪 Reproduction Steps</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="list-decimal list-inside space-y-2 text-slate-300">
                      {analysisResult.reproductionSteps.map((step: string, index: number) => (
                        <li key={index} className="leading-relaxed">{step}</li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>

                {/* Root Cause */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-lg">📖 Root Cause Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-300 leading-relaxed">{analysisResult.rootCause}</p>
                  </CardContent>
                </Card>

                {/* Patch */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-lg flex items-center">
                      <Code className="w-5 h-5 mr-2" />
                      Patch Suggestion
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-slate-900 p-4 rounded-lg text-sm text-slate-300 overflow-x-auto font-mono">
                      {analysisResult.patch}
                    </pre>
                  </CardContent>
                </Card>

                {/* Test Cases */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-lg">✅ Generated Test Cases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside space-y-2 text-slate-300">
                      {analysisResult.testCases.map((test: string, index: number) => (
                        <li key={index} className="leading-relaxed">{test}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {/* Tags */}
                {submittedBug.tags && submittedBug.tags.length > 0 && (
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white text-lg">🏷️ Suggested Tags</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {submittedBug.tags.map((tag: string, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-600 text-white text-sm rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex gap-4">
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => {
                      // Mark as resolved functionality
                      toast({
                        title: "Bug marked as resolved",
                        description: "Great job fixing the issue!",
                      });
                    }}
                  >
                    Mark as Resolved
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-slate-600 text-slate-300 hover:bg-slate-800"
                    onClick={() => {
                      navigator.clipboard.writeText(analysisResult.patch);
                      toast({
                        title: "Patch copied",
                        description: "Code patch copied to clipboard!",
                      });
                    }}
                  >
                    Copy Patch
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-slate-600 text-slate-300 hover:bg-slate-800"
                    onClick={() => {
                      const testCasesText = analysisResult.testCases.join('\n');
                      navigator.clipboard.writeText(testCasesText);
                      toast({
                        title: "Test cases copied",
                        description: "Test cases copied to clipboard!",
                      });
                    }}
                  >
                    Copy Tests
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitBug;
