import React, { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { api } from '../services/api';
import { Send, MessageSquare, User, ArrowLeft } from 'lucide-react';

export default function Chat() {
  const { user } = useSelector((state) => state.auth);
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    socketRef.current = io('http://localhost:5000');

    socketRef.current.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  // Fetch user's chat rooms
  const fetchRooms = async () => {
    try {
      const res = await api.getChatRooms();
      if (res.success) {
        setRooms(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Handle room changes
  useEffect(() => {
    if (activeRoom) {
      // 1. Join websocket room
      socketRef.current.emit('join_room', activeRoom._id);

      // 2. Fetch history
      api.getRoomMessages(activeRoom._id).then(res => {
        if (res.success) {
          setMessages(res.data);
        }
      });
    }
  }, [activeRoom]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoom) return;

    const msgPayload = {
      roomId: activeRoom._id,
      senderId: user._id,
      content: inputText,
    };

    // Emit message to backend socket channel
    socketRef.current.emit('send_message', msgPayload);
    setInputText('');
  };

  const getRecipient = (room) => {
    return room.participants.find(p => p._id !== user._id);
  };

  return (
    <div className="glass-panel border border-slate-800 rounded-2xl overflow-hidden min-h-[calc(100vh-160px)] flex">
      {/* Sidebar rooms list */}
      <div className={`w-full md:w-80 border-r border-slate-900 bg-slate-950/40 flex flex-col ${activeRoom ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-slate-900 text-sm font-bold text-slate-200 flex items-center gap-2">
          <MessageSquare size={16} />
          <span>Active Chats</span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-900/60 p-2 space-y-1">
          {rooms.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">No chats initiated yet.</p>
          ) : (
            rooms.map((room) => {
              const recipient = getRecipient(room);
              return (
                <div
                  key={room._id}
                  onClick={() => setActiveRoom(room)}
                  className={`p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 ${
                    activeRoom?._id === room._id
                      ? 'bg-primary-500/10 border border-primary-500/20 text-slate-100'
                      : 'text-slate-300 hover:bg-slate-900/40 border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-primary-400">
                    {recipient?.name ? recipient.name[0].toUpperCase() : 'C'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate">{recipient?.name || 'Candidate'}</p>
                    <p className="text-[9px] text-slate-500 capitalize">{recipient?.role || 'User'}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main chat details logger */}
      <div className={`flex-1 flex flex-col bg-slate-900/20 ${!activeRoom ? 'hidden md:flex items-center justify-center text-slate-500' : 'flex'}`}>
        {activeRoom ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-slate-900 flex items-center gap-3 bg-slate-950/20">
              <button
                onClick={() => setActiveRoom(null)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 md:hidden"
              >
                <ArrowLeft size={16} />
              </button>
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-primary-400">
                {getRecipient(activeRoom)?.name ? getRecipient(activeRoom).name[0].toUpperCase() : 'C'}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200">{getRecipient(activeRoom)?.name}</h3>
                <p className="text-[9px] text-slate-500 capitalize">{getRecipient(activeRoom)?.role}</p>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[calc(100vh-320px)]">
              {messages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-12">No messages yet. Send a message to start conversing.</p>
              ) : (
                messages.map((msg, idx) => {
                  const isOwnMessage = msg.senderId === user._id;
                  return (
                    <div
                      key={idx}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isOwnMessage
                            ? 'bg-primary-600 text-white rounded-tr-none'
                            : 'bg-slate-950/60 border border-slate-850 text-slate-200 rounded-tl-none'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <span className="text-[8px] text-slate-400 block mt-1 text-right">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={scrollRef}></div>
            </div>

            {/* Input form */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-900 flex gap-3 bg-slate-950/15">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message here..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary-500"
              />
              <button
                type="submit"
                className="p-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl transition-all shadow-lg"
              >
                <Send size={14} />
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-20 text-xs">
            <MessageSquare size={36} className="mx-auto text-slate-700 mb-3" />
            <p>Select an active chat room to review candidate conversations logs.</p>
          </div>
        )}
      </div>
    </div>
  );
}
