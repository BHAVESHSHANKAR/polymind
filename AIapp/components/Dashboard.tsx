import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Dimensions,
  Modal,
  SafeAreaView,
  StatusBar,
  Platform,
  Animated,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AccountSettings from './AccountSettings';
import ChatInterface from './ChatInterface';
import LensButton from './LensButton';
import { useLens } from '../hooks/useLens';

const { width } = Dimensions.get('window');
const statusBarHeight = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [currentChatTitle, setCurrentChatTitle] = useState('New Chat');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarAnimation = useState(new Animated.Value(0))[0];

  // Chat history - will be populated with real data later
  const [chatHistory] = useState<any[]>([
    { id: '1', title: 'React Native Development', lastMessage: 'How to optimize performance?', timestamp: new Date(Date.now() - 86400000) },
    { id: '2', title: 'TypeScript Best Practices', lastMessage: 'Interface vs Type', timestamp: new Date(Date.now() - 172800000) },
    { id: '3', title: 'AI Model Integration', lastMessage: 'Multiple AI providers', timestamp: new Date(Date.now() - 259200000) },
  ]);

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            const result = await logout();
            if (result.success) {
              router.replace('/login');
            } else {
              Alert.alert('Error', result.error || 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const handleNewChat = () => {
    setSelectedChatId(null);
    setCurrentChatTitle('New Chat');
    setShowChat(true);
  };

  const handleChatSelect = (chat: any) => {
    setSelectedChatId(chat.id);
    setCurrentChatTitle(chat.title);
    setShowChat(true);
  };

  const formatChatTime = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const toggleSidebar = () => {
    if (sidebarOpen) {
      // Closing animation
      Animated.timing(sidebarAnimation, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setSidebarOpen(false);
      });
    } else {
      // Opening animation
      setSidebarOpen(true);
      sidebarAnimation.setValue(0);
      Animated.timing(sidebarAnimation, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000000' }}>
      {/* Main Content Area */}
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 16,
          backgroundColor: '#000000',
          paddingTop: Platform.OS === 'android' ? statusBarHeight + 16 : 16,
          borderBottomWidth: 1,
          borderBottomColor: '#1f2937'
        }}>
          <TouchableOpacity
            onPress={handleNewChat}
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: '#3b82f6'
            }}
          >
            <Ionicons name="add" size={20} color="#ffffff" />
          </TouchableOpacity>

          <Text style={{
            color: '#ffffff',
            fontSize: 20,
            fontWeight: '600'
          }}>
            PolyMind
          </Text>

          <TouchableOpacity
            onPress={toggleSidebar}
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: '#1f2937'
            }}
          >
            <Ionicons name="menu" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Main Chat Area */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 }}>
          <View style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: '#1f2937',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 32
          }}>
            <Ionicons name="chatbubbles-outline" size={48} color="#3b82f6" />
          </View>

          <Text style={{
            color: '#ffffff',
            fontSize: 28,
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: 12
          }}>
            Welcome to PolyMind
          </Text>

          <Text style={{
            color: '#9ca3af',
            fontSize: 16,
            textAlign: 'center',
            lineHeight: 24,
            marginBottom: 32,
            paddingHorizontal: 20
          }}>
            Many Minds. One Answer.{'\n'}
            Start a conversation to get intelligent responses from multiple AI models.
          </Text>

          <TouchableOpacity
            onPress={handleNewChat}
            style={{
              backgroundColor: '#3b82f6',
              paddingHorizontal: 32,
              paddingVertical: 16,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center'
            }}
          >
            <Ionicons name="add-circle-outline" size={20} color="#ffffff" />
            <Text style={{
              color: '#ffffff',
              fontSize: 16,
              fontWeight: '600',
              marginLeft: 8
            }}>
              Start New Chat
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sidebar Modal */}
      <Modal
        visible={sidebarOpen}
        animationType="none"
        transparent={true}
        onRequestClose={toggleSidebar}
        statusBarTranslucent={false}
      >
        <View style={{ flex: 1 }}>
          <Animated.View style={{
            flex: 1,
            backgroundColor: sidebarAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: ['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)'],
            })
          }}>
            {/* Overlay to close sidebar */}
            <TouchableOpacity
              style={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0
              }}
              onPress={toggleSidebar}
              activeOpacity={1}
            />

            {/* Sidebar */}
            <Animated.View style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              width: Math.min(width * 0.85, 320),
              backgroundColor: '#111827',
              shadowColor: '#000',
              shadowOffset: {
                width: -2,
                height: 0,
              },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
              transform: [{
                translateX: sidebarAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [Math.min(width * 0.85, 320), 0],
                })
              }]
            }}>
              <SafeAreaView style={{ flex: 1, backgroundColor: '#111827' }}>
                {/* Sidebar Header */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                  borderBottomWidth: 1,
                  borderBottomColor: '#1f2937',
                  paddingTop: Platform.OS === 'android' ? statusBarHeight + 16 : 16,
                }}>
                  <Text style={{
                    color: '#ffffff',
                    fontSize: 18,
                    fontWeight: 'bold'
                  }}>
                    Chats
                  </Text>
                  
                  <TouchableOpacity
                    onPress={toggleSidebar}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      backgroundColor: '#1f2937',
                      minWidth: 44,
                      minHeight: 44,
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close" size={24} color="#ffffff" />
                  </TouchableOpacity>
                </View>

              {/* New Chat Button */}
              <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 }}>
                <TouchableOpacity
                  onPress={() => {
                    handleNewChat();
                    toggleSidebar();
                  }}
                  style={{
                    backgroundColor: '#3b82f6',
                    paddingVertical: 14,
                    paddingHorizontal: 20,
                    borderRadius: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Ionicons name="add" size={20} color="#ffffff" />
                  <Text style={{
                    color: '#ffffff',
                    fontSize: 16,
                    fontWeight: '600',
                    marginLeft: 8
                  }}>
                    New Chat
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Chat List */}
              <ScrollView style={{ flex: 1, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
                {chatHistory.length > 0 ? (
                  <View>
                    <Text style={{
                      color: '#9ca3af',
                      fontSize: 12,
                      fontWeight: '600',
                      marginBottom: 12,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5
                    }}>
                      Recent Chats
                    </Text>
                    
                    {chatHistory.map((chat) => (
                      <TouchableOpacity
                        key={chat.id}
                        onPress={() => {
                          handleChatSelect(chat);
                          toggleSidebar();
                        }}
                        style={{
                          backgroundColor: selectedChatId === chat.id ? '#1f2937' : 'transparent',
                          padding: 16,
                          borderRadius: 12,
                          marginBottom: 8,
                          borderWidth: selectedChatId === chat.id ? 1 : 0,
                          borderColor: '#3b82f6'
                        }}
                      >
                        <Text style={{
                          color: '#ffffff',
                          fontSize: 16,
                          fontWeight: '500',
                          marginBottom: 4
                        }} numberOfLines={2}>
                          {chat.title}
                        </Text>
                        <Text style={{
                          color: '#6b7280',
                          fontSize: 14,
                          marginBottom: 4
                        }} numberOfLines={1}>
                          {chat.lastMessage}
                        </Text>
                        <Text style={{
                          color: '#9ca3af',
                          fontSize: 12
                        }}>
                          {formatChatTime(chat.timestamp)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : (
                  <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingVertical: 60
                  }}>
                    <Ionicons name="chatbubbles-outline" size={48} color="#374151" />
                    <Text style={{
                      color: '#6b7280',
                      fontSize: 16,
                      textAlign: 'center',
                      marginTop: 16,
                      lineHeight: 24
                    }}>
                      No chat history yet.{'\n'}Start a conversation to see your chats here.
                    </Text>
                  </View>
                )}
              </ScrollView>

              {/* User Account Section */}
              <View style={{
                borderTopWidth: 1,
                borderTopColor: '#1f2937',
                padding: 20
              }}>
                <TouchableOpacity
                  onPress={() => {
                    setShowAccountSettings(true);
                    toggleSidebar();
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 16,
                    backgroundColor: '#1f2937',
                    borderRadius: 12,
                    marginBottom: 12
                  }}
                >
                  {user?.photo ? (
                    <Image
                      source={{ uri: user.photo }}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        marginRight: 12
                      }}
                    />
                  ) : (
                    <View style={{
                      width: 40,
                      height: 40,
                      backgroundColor: '#374151',
                      borderRadius: 20,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginRight: 12
                    }}>
                      <Text style={{
                        color: '#ffffff',
                        fontSize: 16,
                        fontWeight: 'bold'
                      }}>
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      color: '#ffffff',
                      fontSize: 16,
                      fontWeight: '500'
                    }} numberOfLines={1}>
                      {user?.name || 'User'}
                    </Text>
                    <Text style={{
                      color: '#9ca3af',
                      fontSize: 14
                    }} numberOfLines={1}>
                      {user?.email}
                    </Text>
                  </View>
                  <Ionicons name="settings-outline" size={20} color="#9ca3af" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleLogout}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 16,
                    backgroundColor: '#dc2626',
                    borderRadius: 12
                  }}
                >
                  <Ionicons name="log-out-outline" size={18} color="#ffffff" />
                  <Text style={{
                    color: '#ffffff',
                    fontSize: 16,
                    fontWeight: '500',
                    marginLeft: 8
                  }}>
                    Sign Out
                  </Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </Animated.View>
        </Animated.View>
        </View>
      </Modal>

      {/* Chat Interface Modal */}
      <Modal
        visible={showChat}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <ChatInterface
          onBack={() => setShowChat(false)}
          chatTitle={currentChatTitle}
        />
      </Modal>

      {/* Account Settings Modal */}
      <Modal
        visible={showAccountSettings}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <AccountSettings onClose={() => setShowAccountSettings(false)} />
      </Modal>
    </SafeAreaView>
  );
}