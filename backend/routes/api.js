const express = require('express');
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Protected route example
router.get('/protected', isAuthenticated, (req, res) => {
  res.json({
    message: 'This is a protected route',
    user: req.user.toJSON(),
    timestamp: new Date().toISOString()
  });
});

// Get all users (admin route - for demo purposes)
router.get('/users', isAuthenticated, async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json({
      users,
      total: users.length,
      currentUser: req.user.email
    });
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user profile
router.put('/user/profile', isAuthenticated, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters' });
    }

    const user = await User.findById(req.user._id);
    user.name = name.trim();
    user.updatedAt = new Date();
    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Delete user account
router.delete('/user/account', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.isActive = false;
    user.updatedAt = new Date();
    await user.save();

    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: 'Account deactivated but logout failed' });
      }
      req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.json({ message: 'Account deactivated successfully' });
      });
    });
  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ error: 'Failed to deactivate account' });
  }
});

// OpenRouter API Key Management
router.post('/user/openrouter-key', isAuthenticated, async (req, res) => {
  try {
    console.log('API Key save request - User:', req.user?.email, 'Body:', { hasApiKey: !!req.body.apiKey });
    
    const { apiKey } = req.body;

    if (!apiKey || apiKey.trim().length === 0) {
      console.log('API Key save error: API key is required');
      return res.status(400).json({ error: 'API key is required' });
    }

    // Basic validation for OpenRouter API key format
    if (!apiKey.startsWith('sk-or-')) {
      console.log('API Key save error: Invalid format');
      return res.status(400).json({ error: 'Invalid OpenRouter API key format' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      console.log('API Key save error: User not found');
      return res.status(404).json({ error: 'User not found' });
    }

    user.setOpenRouterKey(apiKey.trim());
    await user.save();

    console.log('API Key saved successfully for user:', req.user.email);
    res.json({
      message: 'OpenRouter API key saved successfully',
      hasKey: true
    });
  } catch (error) {
    console.error('OpenRouter key save error:', error);
    res.status(500).json({ error: 'Failed to save API key' });
  }
});

router.get('/user/openrouter-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const hasKey = user.hasOpenRouterKey();
    
    res.json({
      hasKey,
      keyInfo: hasKey ? {
        createdAt: user.apiKeys?.openRouter?.createdAt,
        updatedAt: user.apiKeys?.openRouter?.updatedAt
      } : null
    });
  } catch (error) {
    console.error('OpenRouter key check error:', error);
    res.status(500).json({ error: 'Failed to check API key' });
  }
});

router.delete('/user/openrouter-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.setOpenRouterKey(''); // Empty string removes the key
    await user.save();

    res.json({
      message: 'OpenRouter API key removed successfully',
      hasKey: false
    });
  } catch (error) {
    console.error('OpenRouter key removal error:', error);
    res.status(500).json({ error: 'Failed to remove API key' });
  }
});

// Groq API Key Management
router.post('/user/groq-key', isAuthenticated, async (req, res) => {
  try {
    console.log('Groq API Key save request - User:', req.user?.email, 'Body:', { hasApiKey: !!req.body.apiKey });
    
    const { apiKey } = req.body;

    if (!apiKey || apiKey.trim().length === 0) {
      console.log('Groq API Key save error: API key is required');
      return res.status(400).json({ error: 'API key is required' });
    }

    // Basic validation for Groq API key format
    if (!apiKey.startsWith('gsk_')) {
      console.log('Groq API Key save error: Invalid format');
      return res.status(400).json({ error: 'Invalid Groq API key format' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      console.log('Groq API Key save error: User not found');
      return res.status(404).json({ error: 'User not found' });
    }

    user.setGroqKey(apiKey.trim());
    await user.save();

    console.log('Groq API Key saved successfully for user:', req.user.email);
    res.json({
      message: 'Groq API key saved successfully',
      hasKey: true
    });
  } catch (error) {
    console.error('Groq key save error:', error);
    res.status(500).json({ error: 'Failed to save API key' });
  }
});

router.get('/user/groq-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const hasKey = user.hasGroqKey();
    
    res.json({
      hasKey,
      keyInfo: hasKey ? {
        createdAt: user.apiKeys?.groq?.createdAt,
        updatedAt: user.apiKeys?.groq?.updatedAt
      } : null
    });
  } catch (error) {
    console.error('Groq key check error:', error);
    res.status(500).json({ error: 'Failed to check API key' });
  }
});

router.delete('/user/groq-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.setGroqKey(''); // Empty string removes the key
    await user.save();

    res.json({
      message: 'Groq API key removed successfully',
      hasKey: false
    });
  } catch (error) {
    console.error('Groq key removal error:', error);
    res.status(500).json({ error: 'Failed to remove API key' });
  }
});

// Gemini API Key Management
router.post('/user/gemini-key', isAuthenticated, async (req, res) => {
  try {
    console.log('Gemini API Key save request - User:', req.user?.email, 'Body:', { hasApiKey: !!req.body.apiKey });
    
    const { apiKey } = req.body;

    if (!apiKey || apiKey.trim().length === 0) {
      console.log('Gemini API Key save error: API key is required');
      return res.status(400).json({ error: 'API key is required' });
    }

    // Basic validation for Gemini API key format
    if (!apiKey.startsWith('AIza')) {
      console.log('Gemini API Key save error: Invalid format');
      return res.status(400).json({ error: 'Invalid Gemini API key format' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      console.log('Gemini API Key save error: User not found');
      return res.status(404).json({ error: 'User not found' });
    }

    user.setGeminiKey(apiKey.trim());
    await user.save();

    console.log('Gemini API Key saved successfully for user:', req.user.email);
    res.json({
      message: 'Gemini API key saved successfully',
      hasKey: true
    });
  } catch (error) {
    console.error('Gemini key save error:', error);
    res.status(500).json({ error: 'Failed to save API key' });
  }
});

router.get('/user/gemini-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const hasKey = user.hasGeminiKey();
    
    res.json({
      hasKey,
      keyInfo: hasKey ? {
        createdAt: user.apiKeys?.gemini?.createdAt,
        updatedAt: user.apiKeys?.gemini?.updatedAt
      } : null
    });
  } catch (error) {
    console.error('Gemini key check error:', error);
    res.status(500).json({ error: 'Failed to check API key' });
  }
});

router.delete('/user/gemini-key', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.setGeminiKey(''); // Empty string removes the key
    await user.save();

    res.json({
      message: 'Gemini API key removed successfully',
      hasKey: false
    });
  } catch (error) {
    console.error('Gemini key removal error:', error);
    res.status(500).json({ error: 'Failed to remove API key' });
  }
});

// Check available API keys
router.get('/user/available-keys', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      hasOpenRouterKey: user.hasOpenRouterKey(),
      hasGroqKey: user.hasGroqKey(),
      hasGeminiKey: user.hasGeminiKey()
    });
  } catch (error) {
    console.error('Available keys check error:', error);
    res.status(500).json({ error: 'Failed to check available keys' });
  }
});

// Test connectivity to external APIs
router.get('/test-connectivity', isAuthenticated, async (req, res) => {
  const testResults = {};
  
  // Test OpenRouter
  try {
    console.log('Testing OpenRouter connectivity...');
    const openRouterResponse = await fetch('https://openrouter.ai/api/v1/models', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    testResults.openRouter = {
      status: openRouterResponse.status,
      success: openRouterResponse.ok
    };
  } catch (error) {
    testResults.openRouter = {
      success: false,
      error: error.message
    };
  }
  
  // Test Groq
  try {
    console.log('Testing Groq connectivity...');
    const groqResponse = await fetch('https://api.groq.com/openai/v1/models', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    testResults.groq = {
      status: groqResponse.status,
      success: groqResponse.status === 401 || groqResponse.ok // 401 is expected without API key
    };
  } catch (error) {
    testResults.groq = {
      success: false,
      error: error.message
    };
  }
  
  // Test Google Gemini
  try {
    console.log('Testing Google Gemini connectivity...');
    const geminiResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    testResults.gemini = {
      status: geminiResponse.status,
      success: geminiResponse.status === 400 || geminiResponse.ok // 400 is expected without API key
    };
  } catch (error) {
    testResults.gemini = {
      success: false,
      error: error.message
    };
  }
  
  console.log('Connectivity test results:', testResults);
  res.json(testResults);
});

// AI Chat endpoint - check if user has any API key
router.post('/chat', isAuthenticated, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const user = await User.findById(req.user._id);
    const hasAnyKey = user.hasOpenRouterKey() || user.hasGroqKey() || user.hasGeminiKey();

    if (!hasAnyKey) {
      return res.status(400).json({ 
        error: 'No API keys configured. Please add at least one API key in settings.',
        requiresApiKey: true
      });
    }

    res.json({
      message: 'Chat request received',
      hasApiKey: true
    });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({ error: 'Failed to process chat request' });
  }
});

// Helper function to make API requests with retry logic
async function makeAPIRequest(apiUrl, headers, requestBody, retries = 2) {
  console.log(`Making API request to: ${apiUrl}`);
  console.log(`Headers:`, JSON.stringify(headers, null, 2));
  console.log(`Request body:`, JSON.stringify(requestBody, null, 2));
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      console.log(`Attempt ${attempt + 1} of ${retries + 1}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('Request timed out after 30 seconds');
        controller.abort();
      }, 30000); // 30 second timeout
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log(`Request successful! Status: ${response.status}`);
      return response;
    } catch (error) {
      console.error(`API request attempt ${attempt + 1} failed:`, {
        message: error.message,
        code: error.code,
        cause: error.cause,
        stack: error.stack
      });
      
      if (attempt === retries) {
        throw error; // Re-throw on final attempt
      }
      
      // Wait before retrying (exponential backoff)
      const delay = Math.pow(2, attempt) * 1000;
      console.log(`Waiting ${delay}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// AI Chat processing endpoint
router.post('/ai/chat', isAuthenticated, async (req, res) => {
  try {
    const { message, modelId, maxTokens = 1000, temperature = 0.7 } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!modelId) {
      return res.status(400).json({ error: 'Model ID is required' });
    }

    const user = await User.findById(req.user._id);
    
    // Handle PolyMind synthesis model
    if (modelId === 'polymind-synthesis') {
      return res.status(400).json({ 
        error: 'PolyMind synthesis should be handled by the frontend service',
        requiresApiKey: false
      });
    }
    
    // Determine which API to use based on model
    const isGroqModel = modelId === 'llama-3.1-8b-instant';
    const isGeminiModel = modelId === 'gemini-1.5-flash';
    
    let apiKey, apiUrl, headers, requestBody;
    
    if (isGroqModel) {
      apiKey = user.getGroqKey();
      if (!apiKey) {
        return res.status(400).json({ 
          error: 'Groq API key not configured',
          requiresApiKey: true
        });
      }
      apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
      headers = {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      };
      requestBody = {
        model: modelId,
        messages: [{ role: 'user', content: message }],
        max_tokens: maxTokens,
        temperature: temperature
      };
    } else if (isGeminiModel) {
      apiKey = user.getGeminiKey();
      if (!apiKey) {
        return res.status(400).json({ 
          error: 'Gemini API key not configured',
          requiresApiKey: true
        });
      }
      apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`;
      headers = {
        'Content-Type': 'application/json'
      };
      requestBody = {
        contents: [{
          parts: [{ text: message }]
        }],
        generationConfig: {
          maxOutputTokens: maxTokens,
          temperature: temperature
        }
      };
    } else {
      // OpenRouter models
      apiKey = user.getOpenRouterKey();
      if (!apiKey) {
        return res.status(400).json({ 
          error: 'OpenRouter API key not configured',
          requiresApiKey: true
        });
      }
      apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
      headers = {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://polymind.app',
        'X-Title': 'PolyMind AI Assistant'
      };
      requestBody = {
        model: modelId,
        messages: [{ role: 'user', content: message }],
        max_tokens: maxTokens,
        temperature: temperature,
        stream: false
      };
    }

    // Make request to appropriate API with retry logic
    const response = await makeAPIRequest(apiUrl, headers, requestBody);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (parseError) {
        errorData = { error: { message: `HTTP ${response.status}: ${response.statusText}` } };
      }
      
      const apiName = isGroqModel ? 'Groq' : isGeminiModel ? 'Gemini' : 'OpenRouter';
      console.error(`${apiName} API error:`, errorData);
      return res.status(response.status).json({ 
        error: errorData.error?.message || `${apiName} API error: ${response.status}` 
      });
    }

    const data = await response.json();
    let aiResponse;
    
    if (isGeminiModel) {
      // Gemini API response format
      aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received';
    } else {
      // OpenAI-compatible format (Groq, OpenRouter)
      aiResponse = data.choices?.[0]?.message?.content || 'No response received';
    }

    res.json({
      response: aiResponse,
      model: modelId,
      usage: data.usage || data.usageMetadata
    });
  } catch (error) {
    console.error('AI chat processing error:', error);
    
    let errorMessage = 'Failed to process AI request';
    let statusCode = 500;
    
    if (error.name === 'AbortError') {
      errorMessage = 'Request timeout - the AI service took too long to respond';
      statusCode = 408;
    } else if (error.code === 'UND_ERR_CONNECT_TIMEOUT' || error.message.includes('timeout')) {
      errorMessage = 'Connection timeout - unable to reach the AI service';
      statusCode = 408;
    } else if (error.code === 'ENOTFOUND' || error.message.includes('ENOTFOUND')) {
      errorMessage = 'Network error - unable to connect to the AI service';
      statusCode = 503;
    } else if (error.message.includes('fetch failed')) {
      errorMessage = 'Network connection failed - please check your internet connection';
      statusCode = 503;
    }
    
    res.status(statusCode).json({ error: errorMessage });
  }
});

module.exports = router;