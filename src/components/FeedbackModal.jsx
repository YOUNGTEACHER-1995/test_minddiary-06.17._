import { useState, useEffect } from 'react';

export default function FeedbackModal({ feedback, onClose }) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    if (!feedback) return;

    let i = 0;
    setDisplayedText('');
    setIsTyping(true);

    const typingInterval = setInterval(() => {
      if (i < feedback.length) {
        setDisplayedText((prev) => prev + feedback.charAt(i));
        i++;
      } else {
        clearInterval(typingInterval);
        setIsTyping(false);
      }
    }, 50); // 타이핑 속도 조절

    return () => clearInterval(typingInterval);
  }, [feedback]);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-icon">💌</div>
        <h2 className="modal-title">선생님의 답장</h2>
        
        <div className="typing-container">
          {displayedText}
          {isTyping && <span className="cursor"></span>}
        </div>

        {!isTyping && (
          <button className="close-btn" onClick={onClose}>
            닫기
          </button>
        )}
      </div>
    </div>
  );
}
