/**
 * QuickReplyChips Component
 * Quick reply buttons for instant responses
 */

'use client';

interface QuickReply {
  emoji?: string;
  text?: string;
}

interface QuickReplyChipsProps {
  onSend: (message: string) => void;
}

const QUICK_REPLIES: QuickReply[] = [
  { emoji: '👍' },
  { emoji: '❤️' },
  { text: 'Thanks!' },
  { text: 'Sounds good' },
  { text: 'Maybe later' },
];

export function QuickReplyChips({ onSend }: QuickReplyChipsProps) {
  const handleClick = (reply: QuickReply) => {
    const message = reply.emoji || reply.text || '';
    onSend(message);
  };

  return (
    <div className="flex gap-2 overflow-x-auto py-2 px-1 scrollbar-hide">
      {QUICK_REPLIES.map((reply, index) => (
        <button
          key={index}
          onClick={() => handleClick(reply)}
          className="flex-shrink-0 px-4 py-2 rounded-full border bg-background hover:bg-muted transition-colors text-sm font-medium"
        >
          {reply.emoji || reply.text}
        </button>
      ))}
    </div>
  );
}
