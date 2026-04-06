import { useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { chatApi } from '../lib/api';
import { useChatStore } from '../store/chat.store';
import { useAuthStore } from '../store/auth.store';
import { socketEmit, socketOn } from '../lib/socket';
import { useUIStore } from '../store/ui.store';

// ─── Load + listen to a conversation ────────────────────────────────────────
export function useChat(jobId: string) {
  const { user }              = useAuthStore();
  const { error }             = useUIStore();
  const {
    setActiveJob, setMessages, addMessage,
    setTyping, getMessages, setSending, isSending,
  } = useChatStore();

  // Set active conversation
  useEffect(() => {
    setActiveJob(jobId);
    return () => setActiveJob(null);
  }, [jobId, setActiveJob]);

  // Fetch history
  const historyQuery = useQuery({
    queryKey: queryKeys.messages(jobId),
    queryFn:  () => chatApi.getMessages(jobId),
    enabled:  !!jobId,
    onSuccess: (msgs) => setMessages(jobId, msgs),
  } as Parameters<typeof useQuery>[0]);

  // Subscribe to socket events for this conversation
  useEffect(() => {
    if (!jobId) return;

    const offMsg = socketOn.chatMessage((e) => {
      if (e.jobId === jobId) addMessage(jobId, e.message);
    });

    const offTyping = socketOn.typing((e) => {
      if (e.jobId === jobId && e.userId !== user?.id) {
        setTyping(jobId, true);
        setTimeout(() => setTyping(jobId, false), 3000);
      }
    });

    return () => { offMsg(); offTyping(); };
  }, [jobId, user?.id, addMessage, setTyping]);

  // Send message mutation
  const sendMutation = useMutation({
    mutationFn: (content: string) => chatApi.sendMessage(jobId, content),
    onMutate: () => setSending(true),
    onSettled: () => setSending(false),
    onError: (err: Error) => error(err.message),
  });

  const sendMessage = (content: string) => {
    if (!content.trim()) return;
    sendMutation.mutate(content);
  };

  // Typing indicator
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleTyping = (recipientId: string) => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socketEmit.typing({ jobId, recipientId });
    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
    }, 1000);
  };

  return {
    messages:   getMessages(jobId),
    isLoading:  historyQuery.isLoading,
    isSending,
    sendMessage,
    handleTyping,
  };
}