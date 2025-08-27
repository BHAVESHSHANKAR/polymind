import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import PhotoTextExtractor from './PhotoTextExtractor';
import { OpenRouterService, ModelResponse } from '../services/openRouterService';
import ModelResponseCard from './ModelResponseCard';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  modelId?: string;
  modelName?: string;
  status?: 'loading' | 'completed' | 'error';
  error?: string;
}

interface ChatInterfaceProps {
  onBack: () => void;
  chatTitle?: string;
}

export default function ChatInterface({ onBack, chatTitle = 'New Chat' }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [expandedModelId, setExpandedModelId] = useState<string | null>(null);

  const [showCameraExtractor, setShowCameraExtractor] = useState(false);

  const handleCameraExtractor = () => {
    setShowCameraExtractor(true);
  };

  const handleTextToChat = (text: string) => {
    setInputText(text);
    setShowCameraExtractor(false);
  };



  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const currentTime = Date.now();
    const userMessage: Message = {
      id: currentTime.toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    const messageText = inputText.trim();
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      // Get available models (only those with API keys)
      const availableModels = await OpenRouterService.getAvailableModels();
      
      if (availableModels.length === 0) {
        const errorMessage: Message = {
          id: (currentTime + 1).toString(),
          text: 'No API keys configured. Please add at least one API key in Account Settings to use AI models.',
          isUser: false,
          timestamp: new Date(),
          status: 'error',
        };
        setMessages(prev => [...prev, errorMessage]);
        return;
      }

      // Create placeholder messages for each available model with unique IDs
      const modelPlaceholders: Message[] = availableModels.map((model, index) => ({
        id: `${currentTime}_model_${model.id}_${index}`,
        text: '',
        isUser: false,
        timestamp: new Date(),
        modelId: model.id,
        modelName: model.name,
        status: 'loading' as const,
      }));

      // Store the placeholder IDs for this specific request
      const placeholderIds = modelPlaceholders.map(msg => msg.id);

      // Add placeholder messages
      setMessages(prev => [...prev, ...modelPlaceholders]);

      // Send to all models
      await OpenRouterService.sendToAllModels(messageText, (modelResponse: ModelResponse) => {
        setMessages(prev => prev.map(msg => {
          // Only update messages from this specific request (using placeholder IDs)
          if (placeholderIds.includes(msg.id) && msg.modelId === modelResponse.modelId && !msg.isUser) {
            return {
              ...msg,
              text: modelResponse.response,
              status: modelResponse.status,
              error: modelResponse.error,
            };
          }
          return msg;
        }));
      });

    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please check your API key and try again.');
      
      // Add error message
      const errorMessage: Message = {
        id: (currentTime + 999).toString(),
        text: 'Sorry, I encountered an error processing your request. Please make sure you have configured your OpenRouter API key in settings.',
        isUser: false,
        timestamp: new Date(),
        status: 'error',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000000' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: '#1f2937'
        }}>
          <TouchableOpacity
            onPress={onBack}
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: '#1f2937',
              marginRight: 16
            }}
          >
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={{
              color: '#ffffff',
              fontSize: 18,
              fontWeight: '600'
            }}>
              {chatTitle}
            </Text>
            <Text style={{
              color: '#9ca3af',
              fontSize: 12
            }}>
              PolyMind AI Assistant
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#1f2937',
                marginRight: 8
              }}
            >
              <Ionicons name="share-outline" size={20} color="#9ca3af" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#1f2937'
              }}
            >
              <Ionicons name="ellipsis-vertical" size={20} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => {
            // Render user messages normally
            if (message.isUser) {
              return (
                <View
                  key={message.id}
                  style={{
                    marginBottom: 16,
                    alignItems: 'flex-end'
                  }}
                >
                  <View style={{
                    maxWidth: '85%',
                    backgroundColor: '#3b82f6',
                    padding: 16,
                    borderRadius: 16,
                    borderBottomRightRadius: 4,
                  }}>
                    <Text style={{
                      color: '#ffffff',
                      fontSize: 16,
                      lineHeight: 22
                    }}>
                      {message.text}
                    </Text>
                  </View>
                  
                  <Text style={{
                    color: '#6b7280',
                    fontSize: 12,
                    marginTop: 4,
                    marginHorizontal: 8
                  }}>
                    {formatTime(message.timestamp)}
                  </Text>
                </View>
              );
            }

            // Render AI responses with ModelResponseCard
            if (message.modelName) {
              return (
                <View key={message.id} style={{ marginBottom: 8 }}>
                  <ModelResponseCard
                    modelName={message.modelName}
                    modelId={message.modelId || ''}
                    response={message.text}
                    status={message.status || 'loading'}
                    error={message.error}
                    timestamp={message.timestamp}
                    isExpanded={expandedModelId === message.id}
                    onToggleExpanded={() => {
                      setExpandedModelId(expandedModelId === message.id ? null : message.id);
                    }}
                  />
                </View>
              );
            }

            // Render system messages (like welcome message)
            return (
              <View
                key={message.id}
                style={{
                  marginBottom: 16,
                  alignItems: 'flex-start'
                }}
              >
                <View style={{
                  maxWidth: '85%',
                  backgroundColor: '#1f2937',
                  padding: 16,
                  borderRadius: 16,
                  borderBottomLeftRadius: 4,
                }}>
                  <Text style={{
                    color: '#ffffff',
                    fontSize: 16,
                    lineHeight: 22
                  }}>
                    {message.text}
                  </Text>
                </View>
                
                <Text style={{
                  color: '#6b7280',
                  fontSize: 12,
                  marginTop: 4,
                  marginHorizontal: 8
                }}>
                  {formatTime(message.timestamp)}
                </Text>
              </View>
            );
          })}


        </ScrollView>

        {/* Input Area */}
        <View style={{
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderTopWidth: 1,
          borderTopColor: '#1f2937'
        }}>
          {/* Quick Actions */}
          <View style={{
            flexDirection: 'row',
            marginBottom: 12,
            paddingHorizontal: 4
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#1f2937',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
                marginRight: 8
              }}
            >
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>Explain code</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                backgroundColor: '#1f2937',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
                marginRight: 8
              }}
            >
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>Debug issue</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                backgroundColor: '#1f2937',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16
              }}
            >
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>Optimize</Text>
            </TouchableOpacity>
          </View>

          <View style={{
            flexDirection: 'row',
            alignItems: 'flex-end'
          }}>
            <TouchableOpacity
              onPress={handleCameraExtractor}
              style={{
                padding: 12,
                borderRadius: 24,
                backgroundColor: '#1f2937',
                marginRight: 12,
                borderWidth: 1,
                borderColor: '#374151'
              }}
            >
              <Ionicons 
                name="camera" 
                size={20} 
                color="#3b82f6" 
              />
            </TouchableOpacity>

            <View style={{
              flex: 1,
              backgroundColor: '#1f2937',
              borderRadius: 24,
              paddingHorizontal: 16,
              paddingVertical: 12,
              marginRight: 12,
              maxHeight: 120,
              borderWidth: 1,
              borderColor: inputText.trim() ? '#3b82f6' : '#374151'
            }}>
              <TextInput
                style={{
                  color: '#ffffff',
                  fontSize: 16,
                  minHeight: 24
                }}
                placeholder="Message PolyMind..."
                placeholderTextColor="#6b7280"
                value={inputText}
                onChangeText={setInputText}
                multiline
                textAlignVertical="top"
                editable={true}
              />
            </View>

            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={!inputText.trim() || isTyping}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: inputText.trim() && !isTyping ? '#3b82f6' : '#374151',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <Ionicons
                name={isTyping ? "stop-circle" : "send"}
                size={20}
                color={inputText.trim() && !isTyping ? '#ffffff' : '#6b7280'}
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Camera Text Extractor Modal */}
      <Modal
        visible={showCameraExtractor}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowCameraExtractor(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#000000' }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingTop: 50,
            paddingBottom: 20,
          }}>
            <TouchableOpacity
              onPress={() => setShowCameraExtractor(false)}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#1f2937',
              }}
            >
              <Ionicons name="close" size={20} color="#ffffff" />
            </TouchableOpacity>
            <Text style={{
              color: '#ffffff',
              fontSize: 18,
              fontWeight: '600',
              marginLeft: 16,
            }}>
              Extract Text from Photo
            </Text>
          </View>
          
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <PhotoTextExtractor
              onTextToChat={handleTextToChat}
              onTextExtracted={(text) => console.log('Text extracted:', text)}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}