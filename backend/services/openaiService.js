const OpenAI = require('openai');

// Check if OpenAI API key is available
const hasOpenAIKey = process.env.OPENAI_API_KEY && 
                    process.env.OPENAI_API_KEY !== 'your-openai-api-key-here' &&
                    process.env.OPENAI_API_KEY.startsWith('sk-');

console.log('🔍 Debug: OpenAI API Key Status:');
console.log('  - Key exists:', !!process.env.OPENAI_API_KEY);
console.log('  - Key value:', process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.substring(0, 20) + '...' : 'NOT FOUND');
console.log('  - Key starts with sk-:', process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.startsWith('sk-') : false);
console.log('  - hasOpenAIKey:', hasOpenAIKey);

const openai = hasOpenAIKey ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

class OpenAIError extends Error {
  constructor(message) {
    super(message);
    this.name = 'OpenAIError';
  }
}

/**
 * Mock AI analysis for testing when OpenAI is not available
 */
const mockAnalyzeBug = (bugData) => {
  const { title, description, stackTrace = '', code = '', language = '', framework = '' } = bugData;
  
  // Simple mock analysis based on the bug data
  let rootCause = "Unable to determine root cause without AI analysis.";
  let patch = "// No patch available without AI analysis";
  let reproductionSteps = ["1. Reproduce the issue", "2. Check console for errors", "3. Verify the fix"];
  let testCases = ["Test the fix manually", "Verify no regressions"];
  let confidence = 50;

  // Basic analysis based on common patterns
  if (stackTrace && stackTrace.includes("Cannot read property 'map' of undefined")) {
    rootCause = "The error 'Cannot read property map of undefined' indicates that you're trying to call .map() on a variable that is undefined. This commonly happens when data hasn't loaded yet or when the variable is not properly initialized.";
    patch = `// Before (problematic code)
const [items, setItems] = useState([]);
const addItem = () => {
  setItems([...items, newItem]);
};

// After (fixed code)
const [items, setItems] = useState([]);
const addItem = () => {
  if (newItem) { // Add validation
    setItems(prevItems => [...prevItems, newItem]);
  }
};

// Also ensure items is initialized properly
const [items, setItems] = useState([]); // Initialize as empty array`;
    reproductionSteps = [
      "1. Initialize state with useState([])",
      "2. Add validation before updating state",
      "3. Use functional update pattern for state updates",
      "4. Ensure data is loaded before rendering"
    ];
    testCases = [
      "Test with empty array initialization",
      "Test with null/undefined data",
      "Test state updates with validation",
      "Test component re-rendering after state change"
    ];
    confidence = 85;
  } else if (stackTrace && stackTrace.includes("useState")) {
    rootCause = "React useState hook issue detected. This could be related to state initialization, updates, or component re-rendering.";
    patch = `// Ensure proper state initialization
const [items, setItems] = useState([]);

// Use functional updates for state changes
const addItem = (newItem) => {
  setItems(prevItems => [...prevItems, newItem]);
};`;
    reproductionSteps = [
      "1. Check state initialization",
      "2. Verify state update logic",
      "3. Ensure component re-renders",
      "4. Test with React DevTools"
    ];
    testCases = [
      "Test state initialization",
      "Test state updates",
      "Test component re-rendering",
      "Test with different data types"
    ];
    confidence = 75;
  }

  return {
    reproductionSteps,
    rootCause,
    patch,
    testCases,
    confidence,
    explanation: 'Mock analysis provided for testing purposes. Enable OpenAI API for real AI analysis.'
  };
};

/**
 * Analyze a bug report using GPT-4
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
  console.log('🔍 Debug: Starting analyzeBug function');
  console.log('  - Bug data received:', {
    title: bugData.title,
    language: bugData.language,
    framework: bugData.framework
  });
  
  // If no OpenAI key, use mock analysis
  if (!hasOpenAIKey) {
    console.log('⚠️  No OpenAI API key found. Using mock analysis for testing.');
    try {
      const mockResult = mockAnalyzeBug(bugData);
      console.log('✅ Mock analysis completed successfully');
      return mockResult;
    } catch (error) {
      console.error('❌ Mock analysis error:', error);
      return {
        reproductionSteps: ["1. Reproduce the issue", "2. Check console for errors"],
        rootCause: "Unable to analyze bug. Please try again.",
        patch: "// No patch available",
        testCases: ["Test manually"],
        confidence: 0,
        explanation: 'Analysis failed due to an error.'
      };
    }
  }

  console.log('🤖 OpenAI API key found. Starting real AI analysis...');

  try {
    const {
      title = '',
      description = '',
      stackTrace = '',
      code = '',
      language = '',
      framework = ''
    } = bugData;

    console.log('🤖 Starting OpenAI analysis for bug:', title);

    // Construct the prompt for GPT-4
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

    console.log('🤖 Making OpenAI API call...');

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert software developer specializing in debugging and bug analysis. Provide accurate, practical solutions."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3, // Lower temperature for more consistent results
      max_tokens: 2000,
    });

    console.log('✅ OpenAI API call successful');
    console.log('  - Response received:', !!completion.choices[0].message.content);

    const response = completion.choices[0].message.content;
    
    // Parse the JSON response
    let analysis;
    try {
      analysis = JSON.parse(response);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response:', parseError);
      throw new OpenAIError('Invalid response format from AI analysis');
    }

    // Validate the response structure
    if (!analysis.reproductionSteps || !analysis.rootCause || !analysis.patch || !analysis.testCases) {
      throw new OpenAIError('Incomplete analysis response from AI');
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
      explanation: analysis.explanation || 'AI analysis completed'
    };

  } catch (error) {
    console.error('❌ OpenAI analysis error:', error);
    console.error('  - Error type:', error.constructor.name);
    console.error('  - Error message:', error.message);
    console.error('  - Error code:', error.code);
    
    if (error instanceof OpenAIError) {
      throw error;
    }
    
    // If quota exceeded or any OpenAI error, fall back to mock analysis
    if (error.code === 'insufficient_quota' || error.code === 'rate_limit_exceeded' || error.status === 429) {
      console.log('⚠️  OpenAI quota exceeded. Falling back to mock analysis.');
      try {
        const mockResult = mockAnalyzeBug(bugData);
        console.log('✅ Mock analysis completed successfully as fallback');
        return mockResult;
      } catch (mockError) {
        console.error('❌ Mock analysis fallback error:', mockError);
        throw new OpenAIError('OpenAI API quota exceeded. Please try again later.');
      }
    }
    
    if (error.code === 'invalid_api_key') {
      throw new OpenAIError('OpenAI API key is invalid.');
    }
    
    if (error.code === 'model_not_found') {
      throw new OpenAIError('OpenAI model not found. Please check model configuration.');
    }
    
    throw new OpenAIError('Failed to analyze bug. Please try again.');
  }
};

/**
 * Generate a summary of bug analysis
 * @param {Object} analysis - AI analysis results
 * @returns {string} Summary text
 */
const generateSummary = async (analysis) => {
  // If no OpenAI key, return a simple summary
  if (!hasOpenAIKey) {
    return `Analysis completed with ${analysis.confidence}% confidence. Root cause identified and patch provided.`;
  }

  try {
    const prompt = `Summarize the following bug analysis in 2-3 sentences:

Root Cause: ${analysis.rootCause}
Patch: ${analysis.patch.substring(0, 200)}...
Confidence: ${analysis.confidence}%

Provide a concise summary that highlights the main issue and solution.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a technical writer. Provide clear, concise summaries."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 150,
    });

    return completion.choices[0].message.content.trim();

  } catch (error) {
    console.error('Summary generation error:', error);
    return 'Analysis completed successfully.';
  }
};

/**
 * Suggest tags for a bug report
 * @param {Object} bugData - Bug report data
 * @returns {Array} Suggested tags
 */
const suggestTags = async (bugData) => {
  // If no OpenAI key, return basic tags based on data
  if (!hasOpenAIKey) {
    const { language = '', framework = '', stackTrace = '' } = bugData;
    const tags = [];
    
    if (language) tags.push(language);
    if (framework) tags.push(framework);
    
    // Add common tags based on error patterns
    if (stackTrace && stackTrace.includes('map')) tags.push('array-handling');
    if (stackTrace && stackTrace.includes('undefined')) tags.push('null-check');
    if (stackTrace && stackTrace.includes('React')) tags.push('react');
    if (stackTrace && stackTrace.includes('useState')) tags.push('state-management');
    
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

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a software development expert. Suggest relevant, specific tags."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    const response = completion.choices[0].message.content;
    
    try {
      const tags = JSON.parse(response);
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
  OpenAIError
}; 