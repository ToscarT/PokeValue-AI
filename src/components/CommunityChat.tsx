import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, addDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { MessageSquare, Send, User, LogIn, TrendingUp, Info } from 'lucide-react';
import { cn } from '../lib/utils';

interface ChatMessage {
  id: string;
  text: string;
  uid: string;
  displayName: string;
  createdAt: any;
}

export default function CommunityChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(auth.currentUser);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)).reverse();
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      await addDoc(collection(db, 'messages'), {
        text: newMessage,
        uid: user.uid,
        displayName: user.displayName || 'Trainer',
        createdAt: serverTimestamp(),
      });
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden flex flex-col h-[600px] backdrop-blur-md">
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-red-500" />
          <h3 className="font-bold tracking-tight">Trainer Lounge</h3>
        </div>
        {!user && (
          <button 
            onClick={handleLogin}
            className="flex items-center gap-2 px-3 py-1.5 bg-white text-black text-xs font-bold rounded-full hover:bg-gray-200 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" /> Sign in to chat
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-2xl mb-6">
           <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase mb-1">
             <TrendingUp className="w-4 h-4" /> Discussion Topic
           </div>
           <p className="text-sm text-gray-300 italic">"What are your predictions for the SV8 Surging Sparks set? Will Pikachu ex be the next big chase?"</p>
        </div>

        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={cn(
              "flex flex-col max-w-[80%]",
              msg.uid === user?.uid ? "ml-auto items-end" : "mr-auto items-start"
            )}
          >
            <div className="flex items-center gap-1.5 mb-1 px-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{msg.displayName}</span>
              {msg.uid === user?.uid && <User className="w-2.5 h-2.5 text-red-500" />}
            </div>
            <div className={cn(
              "px-4 py-2 rounded-2xl text-sm leading-relaxed",
              msg.uid === user?.uid 
                ? "bg-red-600 text-white rounded-tr-none" 
                : "bg-white/10 text-gray-200 rounded-tl-none border border-white/5"
            )}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      {user ? (
        <form onSubmit={handleSendMessage} className="p-4 bg-black/40 border-t border-white/10 flex gap-2">
          <input 
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Discuss market trends, future sets..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-red-500/50 transition-colors"
          />
          <button 
            type="submit"
            className="p-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      ) : (
        <div className="p-4 text-center text-xs text-gray-500 font-medium">
          Please sign in to join the conversation.
        </div>
      )}
      
      <div className="px-4 py-2 bg-black/60 text-[9px] text-gray-600 flex items-center justify-between">
        <div className="flex items-center gap-1"><Info className="w-3 h-3" /> Community moderation active.</div>
        <div>{messages.length} active trainers</div>
      </div>
    </div>
  );
}
