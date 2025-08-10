const { GoogleGenerativeAI } = require('@google/generative-ai');

// Check if Gemini API key is available
const hasGeminiKey = process.env.GEMINI_API_KEY && 
                    process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here' &&
                    process.env.GEMINI_API_KEY.startsWith('AIza');

console.log('🔍 Debug: Gemini API Key Status:');
console.log('  - Key exists:', !!process.env.GEMINI_API_KEY);
console.log('  - Key value:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 20) + '...' : 'NOT FOUND');
console.log('  - Key starts with AIza:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.startsWith('AIza') : false);
console.log('  - hasGeminiKey:', hasGeminiKey);

const genAI = hasGeminiKey ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

class GeminiError extends Error {
  constructor(message) {
    super(message);
    this.name = 'GeminiError';
  }
}

/**
 * Analyze a bug report using Google Gemini
 * @param {Object} bugData - Bug report data
 * @param {string} bugData.title - Bug title
 * @param {string} bugData.description - Bug description
 * @param {string} bugData.stackTrace - Stack trace
 * @param {string} bugData.code - Problematic code (optional)
 * @param {string} bugData.language - Programming language (optional)
 * @param {string} bugData.framework - Framework (optional)
 * @returns {Object} AI analysis results
 */
const analyzeBug = async (bugData) => {
  console.log('🔍 Debug: Starting Gemini analyzeBug function');
  console.log('  - Bug data received:', {
    title: bugData.title,
    language: bugData.language,
    framework: bugData.framework
  });
  
  // If no Gemini key, throw error
  if (!hasGeminiKey) {
    console.log('⚠️  No Gemini API key found.');
    throw new GeminiError('Gemini API key not configured. Please add GEMINI_API_KEY to your environment variables.');
  }

  console.log('🤖 Gemini API key found. Starting AI analysis...');

  try {
    const {
      title = '',
      description = '',
      stackTrace = '',
      code = '',
      language = '',
      framework = ''
    } = bugData;

    console.log('🤖 Starting Gemini analysis for bug:', title);

    // Construct the prompt for Gemini
    const prompt = `You are an expert software developer and debugging specialist. Analyze the following bug report and provide a comprehensive analysis.

Bug Title: ${title}
Description: ${description}
Stack Trace: ${stackTrace}
${code ? `Problematic Code:\n${code}` : ''}
${language ? `Programming Language: ${language}` : ''}
${framework ? `Framework: ${framework}` : ''}

Please provide your analysis in the following JSON format:
{
  "reproductionSteps": ["step1", "step2", "step3"],
  "rootCause": "Detailed explanation of the root cause",
  "patch": "Before (problematic code)\n// code here\n\nAfter (fixed code)\n// code here",
  "testCases": ["test case 1", "test case 2", "test case 3"],
  "confidence": 85,
  "explanation": "Brief explanation of your analysis approach"
}

Guidelines:
1. Reproduction steps should be clear and actionable
2. Root cause should explain the technical issue clearly
3. Patch should show before/after code comparison
4. Test cases should be specific and testable
5. Confidence should be 0-100 based on how certain you are
6. Focus on practical, implementable solutions

Respond only with valid JSON.`;

    console.log('🤖 Making Gemini API call...');

    // Use Gemini 1.5 Flash model (correct model name)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log('✅ Gemini API call successful');
    console.log('  - Response received:', !!text);

    // Parse the JSON response
    let analysis;
    try {
      // Clean the response - remove any markdown formatting
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      analysis = JSON.parse(cleanText);
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      console.error('Raw response:', text);
      throw new GeminiError('Invalid response format from AI analysis');
    }

    // Validate the response structure
    if (!analysis.reproductionSteps || !analysis.rootCause || !analysis.patch || !analysis.testCases) {
      throw new GeminiError('Incomplete analysis response from AI');
    }

    // Ensure confidence is a number between 0-100
    if (typeof analysis.confidence !== 'number' || analysis.confidence < 0 || analysis.confidence > 100) {
      analysis.confidence = 75; // Default confidence
    }

    return {
      reproductionSteps: analysis.reproductionSteps,
      rootCause: analysis.rootCause,
      patch: analysis.patch,
      testCases: analysis.testCases,
      confidence: analysis.confidence,
      explanation: analysis.explanation || 'AI analysis completed using Gemini'
    };

  } catch (error) {
    console.error('❌ Gemini analysis error:', error);
    console.error('  - Error type:', error.constructor.name);
    console.error('  - Error message:', error.message);
    
    if (error instanceof GeminiError) {
      throw error;
    }
    
    if (error.message && error.message.includes('quota')) {
      throw new GeminiError('Gemini API quota exceeded. Please try again later.');
    }
    
    if (error.message && error.message.includes('API key')) {
      throw new GeminiError('Gemini API key is invalid.');
    }
    
    throw new GeminiError('Failed to analyze bug. Please try again.');
  }
};

/**
 * Generate a summary of bug analysis
 * @param {Object} analysis - AI analysis results
 * @returns {string} Summary text
 */
const generateSummary = async (analysis) => {
  if (!hasGeminiKey) {
    return `Analysis completed with ${analysis.confidence}% confidence. Root cause identified and patch provided.`;
  }

  try {
    const prompt = `Summarize the following bug analysis in 2-3 sentences:

Root Cause: ${analysis.rootCause}
Patch: ${analysis.patch.substring(0, 200)}...
Confidence: ${analysis.confidence}%

Provide a concise summary that highlights the main issue and solution.`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    return response.text().trim();

  } catch (error) {
    console.error('Summary generation error:', error);
    return 'Analysis completed successfully using Gemini.';
  }
};

/**
 * Suggest tags for a bug report
 * @param {Object} bugData - Bug report data
 * @returns {Array} Suggested tags
 */
const suggestTags = async (bugData) => {
  if (!hasGeminiKey) {
    const { language = '', framework = '', stackTrace = '' } = bugData;
    const tags = [];
    
    if (language) tags.push(language);
    if (framework) tags.push(framework);
    
    // Add common tags based on error patterns
    if (stackTrace && stackTrace.includes('null pointer')) tags.push('null-pointer');
    if (stackTrace && stackTrace.includes('runtime error')) tags.push('runtime-error');
    if (stackTrace && stackTrace.includes('member access')) tags.push('member-access');
    
    return tags.slice(0, 5);
  }

  try {
    const { title, description, language, framework } = bugData;

    const prompt = `Based on the following bug report, suggest 3-5 relevant tags (single words or short phrases):

Title: ${title}
Description: ${description}
Language: ${language || 'Not specified'}
Framework: ${framework || 'Not specified'}

Respond with a JSON array of tags: ["tag1", "tag2", "tag3"]`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    try {
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const tags = JSON.parse(cleanText);
      return Array.isArray(tags) ? tags.slice(0, 5) : [];
    } catch (parseError) {
      console.error('Failed to parse tags response:', parseError);
      return [];
    }

  } catch (error) {
    console.error('Tag suggestion error:', error);
    return [];
  }
};

module.exports = {
  analyzeBug,
  generateSummary,
  suggestTags,
  GeminiError
}; 