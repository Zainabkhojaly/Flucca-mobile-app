import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, Button, FlatList, ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { socket } from '@/services/socket'; // Import socket utility
import { tripApi } from '@/services/api'; // Add this import
import { chatApi } from '@/services/api';
import { API_BASE_URL } from '@/services/api';

interface Message {
  _id: string;
  sender: string;
  receiver: string;
  message: string;
  createdAt: string;
}

export default function ChatScreen() {
  const { tripId, passengerId } = useLocalSearchParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [otherUserId, setOtherUserId] = useState<string | null>(null);
  const [otherUserName, setOtherUserName] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);

  // Determine the other user's ID and name robustly
  useEffect(() => {
    const resolveOtherUser = async () => {
      if (!user?.id || !tripId) return;
      if (user.role?.toLowerCase() === 'driver') {
        // Driver: get passengerId from params
        if (passengerId) {
          setOtherUserId(String(passengerId));
          // Fetch passenger name
          try {
            const trip = await tripApi.getTripById(String(tripId));
            let passengerName = null;
            if (Array.isArray(trip.passengerUsers) && trip.passengerUsers.length > 0) {
              const first: any = trip.passengerUsers[0];
              if (typeof first === 'object' && first !== null && 'name' in first) passengerName = first.name;
            }
            if (passengerName) setOtherUserName(passengerName);
          } catch {}
        } else {
          setError('No passenger assigned to this trip.');
        }
      } else {
        // Passenger: get captain robustly
        try {
          const trip = await tripApi.getTripById(String(tripId));
          let driverId = null;
          let driverName = null;
          if (typeof trip.captain === 'string') driverId = trip.captain;
          else if (trip.captain && typeof trip.captain === 'object' && ('_id' in trip.captain || 'id' in trip.captain)) {
            driverId = (trip.captain as any)._id || (trip.captain as any).id;
            if ('name' in trip.captain) driverName = (trip.captain as any).name;
          }
          else if ((trip as any).captainUser && typeof (trip as any).captainUser === 'object' && (('_id' in (trip as any).captainUser) || ('id' in (trip as any).captainUser))) {
            driverId = (trip as any).captainUser._id || (trip as any).captainUser.id;
            if ('name' in (trip as any).captainUser) driverName = (trip as any).captainUser.name;
          }
          if (driverId) {
            setOtherUserId(String(driverId));
          }
          if (driverName) setOtherUserName(driverName);
          else setError('You can only chat after a captain accepts your trip. Please wait for a captain to accept your offer.');
        } catch (e) {
          setError('Failed to load trip details.');
        }
      }
    };
    resolveOtherUser();
  }, [user?.id, user?.role, tripId, passengerId]);

  // Fetch initial chat history via REST
  const fetchMessages = async () => {
    if (!user?.id || !otherUserId || !tripId || !user?.token) return;
    if (error) return; // Prevent API call if error
    setLoading(true);
    try {
      console.log('Fetching messages:', { userId: otherUserId, trip: tripId });
      const res = await axios.get(`${API_BASE_URL}/api/chat`, {
        params: { userId: otherUserId, trip: tripId },
        headers: { Authorization: `Bearer ${user.token}` },
        timeout: 10000, // 10 seconds for debug
      });
      console.log('Fetched messages:', res.data);
      setMessages(res.data);
      setError(null);
    } catch (err: any) {
      if (err.response) {
        console.error('Chat fetch error (response):', err.response.status, err.response.data);
      } else if (err.request) {
        console.error('Chat fetch error (no response):', err.message, err.request);
      } else {
        console.error('Chat fetch error (setup):', err.message);
      }
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  // Defensive: log and fallback for otherUserId
  useEffect(() => {
    if (!otherUserId && !error) {
      console.warn('otherUserId not set, chat will not load.');
    }
  }, [otherUserId, error]);

  // Real-time and polling for new messages
  useEffect(() => {
    if (!otherUserId || error) return;
    fetchMessages(); // Only fetch on mount/when user/trip changes
    if (tripId) {
      socket.emit('joinTrip', tripId.toString());
    }
    const onMessage = (msg: any) => {
      const msgTripId = msg.trip || msg.tripId;
      if (msgTripId && msgTripId.toString() === tripId?.toString()) {
        setMessages((prev) => {
          const uniqueId = msg.id || msg._id || Math.random().toString();
          if (prev.some(m => m._id === uniqueId)) return prev;
          return [...prev, {
            _id: uniqueId,
            sender: msg.sender || msg.senderId,
            receiver: msg.receiver || msg.receiverId,
            message: msg.message,
            createdAt: msg.createdAt || msg.timestamp || new Date().toISOString(),
          }];
        });
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    };
    socket.on('chatMessage', onMessage);
    return () => {
      socket.off('chatMessage', onMessage);
      if (tripId) {
        socket.emit('leaveTrip', tripId.toString());
      }
    };
  }, [user?.id, otherUserId, tripId, error]);

  // Scroll to bottom on new message
  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages.length]);

  // Send message via backend and socket
  const handleSend = async () => {
    if (!input.trim() || !user?.id || !otherUserId || !tripId || error) return;
    setSending(true);
    try {
      // Save message to backend (use backend property names)
      const safeTripId = Array.isArray(tripId) ? tripId[0] : (tripId || '');
      const safeReceiverId = Array.isArray(otherUserId) ? otherUserId[0] : (otherUserId || '');
      // Emit socket event for real-time delivery immediately
      socket.emit('chatMessage', {
        tripId: safeTripId, // use tripId for backend compatibility
        sender: user.id,
        receiver: safeReceiverId,
        message: input.trim(),
        id: Math.random().toString(), // temporary id for instant delivery
        createdAt: new Date().toISOString(),
      });
      // Save message to backend
      const saved = await chatApi.sendMessage({
        receiver: safeReceiverId,
        message: input.trim(),
        trip: safeTripId,
      } as any);
      setInput('');
      setMessages((prev) => [
        ...prev,
        {
          _id: saved.id || Math.random().toString(),
          sender: user.id,
          receiver: safeReceiverId,
          message: saved.message,
          createdAt: saved.createdAt,
        },
      ]);
    } catch (err: any) {
      if (err.response) {
        console.error('Send message error (response):', err.response.status, err.response.data);
      } else if (err.request) {
        console.error('Send message error (no response):', err.message, err.request);
      } else {
        console.error('Send message error (setup):', err.message);
      }
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  // Show error as a banner above the input if it's the 'wait for captain' error, otherwise show full screen error
  const isWaitForCaptainError = error === 'You can only chat after a captain accepts your trip. Please wait for a captain to accept your offer.';

  if (error && !isWaitForCaptainError) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'red', margin: 32, fontSize: 16, textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  if (!otherUserId) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#006994" style={{ marginTop: 32 }} />
        <Text style={{ color: '#6B7280', margin: 16 }}>Loading chat...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Chat</Text>
          {otherUserName && <Text style={styles.subtitle}>Chatting with: {otherUserName}</Text>}
          <Text style={styles.subtitle}>Trip ID: {tripId}</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#006994" style={{ marginTop: 32 }} />
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <View style={[styles.message, item.sender === user?.id ? styles.myMessage : styles.otherMessage]}>
                  <Text style={styles.messageText}>{item.message}</Text>
                  <Text style={styles.messageMeta}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
                </View>
              )}
              contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === 'android' ? 100 : 80 }}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              ListEmptyComponent={<Text style={{ color: '#6B7280', textAlign: 'center', marginTop: 32 }}>No messages yet.</Text>}
            />
          )}
        </View>
        {isWaitForCaptainError && (
          <Text style={{ color: '#eab308', textAlign: 'center', marginBottom: 4, fontWeight: 'bold' }}>{error}</Text>
        )}
        {/* Move input row outside main chat area for Android */}
      </SafeAreaView>
      <View
        style={[
          styles.inputRow,
          Platform.OS === 'android' && {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderColor: '#E5E7EB',
            paddingBottom: 8,
            elevation: 10,
            zIndex: 10,
          },
        ]}
      >
        <TextInput
          style={[styles.input, Platform.OS === 'android' && { minHeight: 44, fontSize: 17 }]}
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
          editable={!sending && !isWaitForCaptainError}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={sending || !input.trim() || isWaitForCaptainError}
          style={{
            backgroundColor: sending || !input.trim() || isWaitForCaptainError ? '#ccc' : '#006994',
            borderRadius: 8,
            paddingVertical: 12,
            paddingHorizontal: 18,
            marginLeft: 8,
            justifyContent: 'center',
            alignItems: 'center',
            minWidth: 56,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{sending ? '...' : 'Send'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 4,
    color: '#006994',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 8,
    maxWidth: '80%',
  },
  myMessage: {
    backgroundColor: '#D1FAE5',
    alignSelf: 'flex-end',
  },
  otherMessage: {
    backgroundColor: '#E5E7EB',
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
    color: '#1F2937',
  },
  messageMeta: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'right',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
    backgroundColor: '#fff',
  },
}); 