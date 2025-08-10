import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bug, Code, Zap, ArrowRight, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { healthAPI } from '@/services/api';

const Index = () => {
  const { user } = useAuth();
  const [testResult, setTestResult] = useState<string>('');

  const testAPIConnection = async () => {
    try {
      setTestResult('Testing...');
      const response = await healthAPI.check();
      setTestResult(`✅ API Connected! Status: ${response.status}`);
    } catch (error: any) {
      setTestResult(`❌ API Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <section className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Debug Smarter,
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Not Harder
              </span>
            </h1>
            <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Harness the power of AI to analyze stack traces, generate reproduction steps, 
              and create patches for your bugs. Turn debugging frustration into instant solutions.
            </p>
            
            {/* API Test Button - Remove this after debugging */}
            <div className="mb-6">
              <Button 
                onClick={testAPIConnection}
                variant="outline" 
                className="border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                Test API Connection
              </Button>
              {testResult && (
                <p className="mt-2 text-sm text-slate-400">{testResult}</p>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/submit">
                    <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg">
                      Analyze Your Bug
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link to="/auth">
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="border-slate-600 text-slate-300 hover:bg-slate-800 px-8 py-3 text-lg"
                    >
                      Sign Up Free
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-xl text-slate-300">Three simple steps to bug-free code</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-800/50 rounded-xl p-8 border border-slate-700 hover:border-purple-500 transition-colors">
              <div className="bg-purple-600 rounded-lg p-3 w-fit mb-6">
                <Bug className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">1. Submit Bug</h3>
              <p className="text-slate-300 leading-relaxed">
                Paste your stack trace, error message, or problematic code. 
                Our AI understands multiple programming languages and frameworks.
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-xl p-8 border border-slate-700 hover:border-purple-500 transition-colors">
              <div className="bg-purple-600 rounded-lg p-3 w-fit mb-6">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">2. AI Analysis</h3>
              <p className="text-slate-300 leading-relaxed">
                Advanced AI models analyze your bug, understand the context, 
                and identify the root cause with precision.
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-xl p-8 border border-slate-700 hover:border-purple-500 transition-colors">
              <div className="bg-purple-600 rounded-lg p-3 w-fit mb-6">
                <Code className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">3. Get Solution</h3>
              <p className="text-slate-300 leading-relaxed">
                Receive reproduction steps, root cause analysis, code patches, 
                and test cases ready to implement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Powerful Features</h2>
            <p className="text-xl text-slate-300">Everything you need to solve bugs faster</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Reproduction Steps", desc: "Clear step-by-step instructions" },
              { title: "Root Cause Analysis", desc: "Deep technical explanations" },
              { title: "Code Patches", desc: "Ready-to-use fix suggestions" },
              { title: "Test Cases", desc: "Automated tests for your fixes" },
              { title: "Multi-Language", desc: "Support for 20+ languages" },
              { title: "Framework Smart", desc: "React, Node.js, Python, and more" },
              { title: "Real-time", desc: "Get results in seconds" },
              { title: "Export Ready", desc: "Copy, download, or share" }
            ].map((feature, index) => (
              <div key={index} className="bg-slate-800/30 rounded-lg p-6 border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Fix Your Bugs?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Join thousands of developers who debug smarter with AI assistance
          </p>
          {user ? (
            <Link to="/dashboard">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg">
                Go to Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          ) : (
            <Link to="/auth">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg">
                Start Debugging Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <Bug className="h-6 w-6 text-purple-400" />
              <span className="ml-2 text-lg font-bold text-white">BugWhisperer</span>
            </div>
            <div className="text-slate-400 text-sm">
              © 2024 BugWhisperer. Powered by AI for developers.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
