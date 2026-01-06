
import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.role === 'assistant';

  return (
    <div className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'} animate-in fade-in duration-300`}>
      <div className={`flex max-w-[90%] sm:max-w-[80%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-1 ${
          isBot ? 'bg-indigo-600 text-white mr-3' : 'bg-slate-800 text-white ml-3'
        }`}>
          <i className={`fa-solid ${isBot ? 'fa-robot' : 'fa-user'} text-xs`}></i>
        </div>
        
        <div className={`px-4 py-3 rounded-2xl ${
          isBot 
            ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm' 
            : 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-100'
        }`}>
          <div className="text-sm sm:text-base leading-relaxed break-words whitespace-pre-wrap">
            {message.content}
          </div>
          <div className={`text-[9px] mt-2 font-medium uppercase tracking-tighter opacity-60 ${isBot ? 'text-slate-400' : 'text-indigo-200'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  );
};
